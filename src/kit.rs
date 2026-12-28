//! The building track. Buildings are written with the parts the finished library buildings are made
//! from (structure-kit.js, building-parts.js, dressing.js), so the LLM only writes one short
//! `function make(s){...}` for each design. This file holds what it is shown (library/kit/) and puts
//! the finished designs together into one model file.

use crate::checker::{cap_first, Opts, Plot};
use crate::library::{words, Library, BUNDLED};
use anyhow::{bail, Result};
use regex::Regex;

/// Files every kit building is loaded with, in this order.
pub const NEEDS: &[&str] = &["dressing.js", "structure-kit.js", "building-parts.js"];
/// The poses every kit building has.
pub const POSES: &[&str] = &["plain", "open", "spring", "summer", "autumn", "winter"];
const START: &str = "// ---- design: ";
const END: &str = "// ---- end of design ----";

/// One design: what the LLM wrote for it, and what it is called.
#[derive(Debug, Clone, PartialEq)]
pub struct Design { pub id: String, pub label: String, pub code: String }

/// The finished model that new designs are made for (`vary`).
#[derive(Debug, Clone)]
pub struct Original { pub name: String, pub file: String, pub pose: String }

/// A worked example the LLM is shown.
#[derive(Debug, Clone)]
pub struct Example { pub title: String, pub tags: String, pub plot: Option<Plot>, pub code: String }

/// A kit file: your own copy in library/kit/ if there is one, else the one inside vu-forge.
fn file(lib: &Library, name: &str) -> Option<String> {
    std::fs::read_to_string(lib.dir.join("kit").join(name)).ok()
        .or_else(|| BUNDLED.get_file(format!("kit/{name}")).and_then(|f| f.contents_utf8()).map(String::from))
}

pub fn reference(lib: &Library) -> Option<String> { file(lib, "reference.md") }

/// A picture of finished buildings, which the planner and the reviewer measure new ones against (base64 JPEG).
pub fn style_picture(lib: &Library) -> Option<String> {
    use base64::Engine;
    let bytes = std::fs::read(lib.dir.join("kit").join("style.jpg")).ok().or_else(|| BUNDLED.get_file("kit/style.jpg").map(|f| f.contents().to_vec()))?;
    Some(base64::engine::general_purpose::STANDARD.encode(bytes))
}

/// "8 x 6.5" as a plot around the origin.
pub fn parse_plot(s: &str) -> Option<Plot> {
    let (w, d) = s.trim().split_once('x')?;
    let (w, d): (f64, f64) = (w.trim().parse().ok()?, d.trim().parse().ok()?);
    (w > 0.0 && d > 0.0).then(|| Plot::centred(w, d))
}

pub fn parse_example(text: &str) -> Example {
    let field = |k: &str| text.lines().find_map(|l| l.strip_prefix(&format!("// {k}: "))).unwrap_or("").trim().to_string();
    let title = text.lines().next().unwrap_or("").trim_start_matches('/').trim().to_string();
    let at = text.find("function make(").unwrap_or(0);
    Example { title, tags: field("Tags"), plot: parse_plot(&field("Plot")), code: text[at..].trim().to_string() }
}

/// Every worked example: the ones that came with vu-forge, your own in library/kit/examples/, and
/// the designs of kit buildings you approved into the library.
pub fn examples(lib: &Library) -> Vec<Example> {
    let mut texts: std::collections::BTreeMap<String, String> = Default::default();
    if let Some(d) = BUNDLED.get_dir("kit/examples") {
        for f in d.files() {
            if let (Some(n), Some(t)) = (f.path().file_name(), f.contents_utf8()) { texts.insert(n.to_string_lossy().into(), t.into()); }
        }
    }
    if let Ok(rd) = std::fs::read_dir(lib.dir.join("kit").join("examples")) {
        for p in rd.flatten().map(|e| e.path()).filter(|p| p.extension().is_some_and(|x| x == "js")) {
            if let Ok(t) = std::fs::read_to_string(&p) { texts.insert(p.file_name().unwrap_or_default().to_string_lossy().into(), t); }
        }
    }
    let mut out: Vec<Example> = texts.values().map(|t| parse_example(t)).collect();
    for m in lib.models().iter().filter(|m| m.entry.example && m.code.contains(START)) {
        let plot = plot_of(&m.code);
        for d in designs_in(&m.code) {
            out.push(Example { title: format!("{} ({})", d.label, m.names.first().cloned().unwrap_or_default()), tags: m.entry.tags.join(", "), plot, code: d.code });
        }
    }
    out
}

/// The examples that share the most words with the request, within `max_chars` (always at least one).
pub fn pick(all: &[Example], text: &str, count: usize, max_chars: usize) -> Vec<Example> {
    let want = words(text);
    let mut scored: Vec<(usize, &Example)> = all.iter().map(|e| (want.intersection(&words(&format!("{} {}", e.title, e.tags))).count(), e)).collect();
    scored.sort_by(|a, b| b.0.cmp(&a.0));
    let (mut out, mut used) = (vec![], 0);
    for (_, e) in scored {
        if out.len() >= count.max(1) { break; }
        if !out.is_empty() && used + e.code.len() > max_chars { continue; }
        used += e.code.len();
        out.push(e.clone());
    }
    out
}

/// Takes the `make` function out of a reply. Lines before it (a repeated `const {C} = STRUCTUREKIT;`) are kept: they end up inside the design.
pub fn clean(code: &str) -> Result<String, String> {
    if code.contains("BUILDINGPARTS.family") || Regex::new(r"(?m)^(?:async\s+)?function\s+(?:build|pose)[A-Z]|^function\s+\w+Geos\b").unwrap().is_match(code) {
        return Err("Send only `function make(s){ ... }`: no build, pose or Geos functions, vu-forge adds those.".into());
    }
    if !Regex::new(r"(?m)^\s*function\s+make\s*\(\s*s\s*\)").unwrap().is_match(code) {
        return Err("The reply has no `function make(s){ ... }`. Write the design as that one function.".into());
    }
    if code.contains(START) || code.contains(END) { return Err("Leave out the `// ---- design` lines.".into()); }
    Ok(code.trim().to_string())
}

fn js_str(s: &str) -> String { serde_json::to_string(s).unwrap_or_else(|_| "\"\"".into()) }
fn one_line(s: &str) -> String { s.split_whitespace().collect::<Vec<_>>().join(" ") }

/// The whole model file: header, the family with its designs, and the build and pose functions.
/// `facts` are the header lines about size and counts, known only after a check.
pub fn assemble(name: &str, about: &str, designs: &[Design], plot: Plot, original: Option<&Original>, facts: &str) -> String {
    let (cap, upper, n) = (cap_first(name), name.to_uppercase(), designs.len());
    let list = designs.iter().enumerate().map(|(i, d)| format!("{} {}", i + 1, one_line(&d.label))).collect::<Vec<_>>().join(", ");
    let spins = designs.iter().any(|d| Regex::new(r"\bs\.(waterwheel|sails)\(|\bspin\s*:").unwrap().is_match(&d.code));
    let mut needs: Vec<String> = NEEDS.iter().map(|s| s.to_string()).collect();
    needs.extend(original.map(|o| o.file.clone()));
    let mut s = format!(
        "// ===== MODEL: {name} =====\n// {} {}: {list}. build{cap}(seed, design): design 1 to {n}{}; left out, the seeds go through them in turn.\n",
        one_line(about).trim_end_matches('.'), if n == 1 { "in one design" } else { "in several designs on the same plot" }, if original.is_some() { ", or 0 for the original" } else { "" });
    s += &format!("// Plot: {:.1} x {:.1} m. {}\n", plot.width(), plot.depth(), if facts.is_empty() { "Size: inside the plot." } else { facts });
    s += "// Origin on the ground in the middle of the plot; it faces +z. Pivots: door and any other moving part, each at its hinge.\n";
    s += &format!("// Poses: plain, open, closed, spring, summer, autumn, winter{}, state. Needs {} first. Extra groups: none.\n", if spins { ", working, still" } else { "" }, needs.join(", "));
    s += &format!("const {upper} = BUILDINGPARTS.family({{\n  pad:{},\n", plot.js());
    if let Some(o) = original {
        let c = cap_first(&o.name);
        s += &format!("  original:{{build:seed => build{c}(seed), pose:(m, p, t, dt) => pose{c}(m, p, t, dt), plain:{}, places:() => ({{pad:{}}})}},\n", js_str(&o.pose), plot.js());
    }
    s += "  designs:[\n";
    for d in designs {
        s += &format!("    {START}{} | {} ----\n", d.id, one_line(&d.label));
        s += &format!("    {{id:{}, label:{}, make:s => {{ const {{C, V, M4, dim}} = STRUCTUREKIT;\n", js_str(&d.id), js_str(&one_line(&d.label)));
        for l in d.code.lines() { s += "      "; s += l; s += "\n"; }
        s += &format!("      return make(s); }}}},\n    {END}\n");
    }
    s += &format!("  ]\n}});\nfunction {name}Geos(){{ return {upper}.geos(); }}\nfunction build{cap}(seed, design){{ return {upper}.build(seed, design); }}\nfunction pose{cap}(m, pose, t, dt){{ {upper}.pose(m, pose, t, dt); }}\n");
    s
}

/// The designs inside a file written by `assemble`.
pub fn designs_in(code: &str) -> Vec<Design> {
    code.split(START).skip(1).filter_map(|part| {
        let part = part.split(END).next()?;
        let mut lines = part.lines();
        let (id, label) = lines.next()?.trim_end_matches('-').trim().split_once('|').map(|(a, b)| (a.trim().to_string(), b.trim().to_string()))?;
        let mut body: Vec<&str> = lines.skip(1).map(|l| l.strip_prefix("      ").unwrap_or(l)).collect();
        while body.last().is_some_and(|l| l.trim().is_empty() || l.trim() == "return make(s); }},") { body.pop(); }
        Some(Design { id, label, code: body.join("\n") })
    }).collect()
}

/// Whether a file was written by `assemble`.
pub fn is_family(code: &str) -> bool { code.contains(START) && code.contains("BUILDINGPARTS.family(") }

/// Puts revised designs (each between its marker lines) into a finished file; the others stay as they are.
pub fn replace_designs(file: &str, reply: &str) -> Result<String, String> {
    let have: Vec<String> = designs_in(file).into_iter().map(|d| d.id).collect();
    // a reply may hold only `function make`, without the wrapping line that assemble() writes
    let sent: Vec<(String, String)> = reply.split(START).skip(1).filter_map(|p| {
        let p = p.split(END).next()?;
        let (head, body) = p.split_once('\n')?;
        let id = head.trim_end_matches('-').split('|').next()?.trim().to_string();
        let mut body: Vec<&str> = body.lines().filter(|l| !l.contains("make:s =>") && l.trim() != "return make(s); }},").collect();
        let dent = body.iter().filter(|l| !l.trim().is_empty()).map(|l| l.len() - l.trim_start().len()).min().unwrap_or(0);
        for l in body.iter_mut() { *l = l.get(dent..).unwrap_or(""); }
        Some((id, body.join("\n").trim().to_string()))
    }).collect();
    let sent = match (sent.is_empty(), have.len()) { (true, 1) => vec![(have[0].clone(), reply.trim().to_string())], _ => sent };
    if sent.is_empty() { return Err(format!("Send the changed designs with their `{START}id | label ----` and `{END}` lines (the ids are {}).", have.join(", "))); }
    let mut out = file.to_string();
    for (id, code) in sent {
        if !have.contains(&id) { return Err(format!("There is no design with the id `{id}`; the ids are {}.", have.join(", "))); }
        let code = clean(&code)?;
        let start = out.find(&format!("{START}{id} |")).ok_or("design not found")?;
        let end = start + out[start..].find(END).ok_or("design has no end")?;
        // keep the two lines assemble() wrote above the code: the marker and the wrapper
        let head: String = out[start..end].split_inclusive('\n').take(2).collect();
        let body: String = code.lines().map(|l| format!("      {l}\n")).collect();
        out.replace_range(start..end, &format!("{head}{body}      return make(s); }}}},\n    "));
    }
    Ok(out)
}

/// The plot in a file written by `assemble`.
pub fn plot_of(code: &str) -> Option<Plot> {
    let c = Regex::new(r"pad:\{x0:(-?[\d.]+), x1:(-?[\d.]+), z0:(-?[\d.]+), z1:(-?[\d.]+)\}").unwrap().captures(code)?;
    let n = |i: usize| c[i].parse::<f64>().ok();
    Some(Plot { x0: n(1)?, x1: n(2)?, z0: n(3)?, z1: n(4)? })
}

/// Triangles a bare building on this plot should have at least. Measured on the finished library buildings:
/// the plainest small ones (stalls, footbridges) have 700 to 1,000, the plainest house-sized ones 2,200.
pub fn min_triangles(p: &Plot) -> u32 {
    match p.width() * p.depth() { a if a < 16.0 => 600, a if a < 26.0 => 1200, _ => 1900 }
}

/// How a kit building is checked: with its shared files, on its plot, one look for each design.
pub fn check_opts(lib: &Library, plot: Option<Plot>, labels: &[String], original: Option<&Original>, kit_code: &str) -> Result<Opts> {
    let mut needs: Vec<String> = NEEDS.iter().map(|s| s.to_string()).collect();
    needs.extend(original.map(|o| o.file.clone()));
    if labels.is_empty() { bail!("no designs to check"); }
    Ok(Opts {
        needs: lib.needs_code(&needs)?,
        seeds: labels.iter().enumerate().map(|(i, l)| (i as u32 + 1, if labels.len() > 1 { format!("{} {l}", i + 1) } else { String::new() })).collect(),
        min_triangles: plot.as_ref().map(min_triangles).unwrap_or(0), plot, loose: true, kit_code: kit_code.to_string(),
        lowest_y_tol: Some(0.35),       // door steps, fence posts and mill wheels of the kit reach into the ground
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_file_gives_back_its_designs() {
        let d = vec![
            Design { id: "a".into(), label: "stone house".into(), code: "function make(s){\n  s.house({w:4, d:3, h:2.6});\n}".into() },
            Design { id: "b".into(), label: "log house".into(), code: "const k = 1;\nfunction make(s){\n  s.box(1, 1, 1, 0, 0.5, 0, C.OAK);\n}".into() },
        ];
        let p = Plot::centred(6.0, 5.5);
        let f = assemble("hut", "A hut.", &d, p, None, "");
        assert_eq!(designs_in(&f), d);
        assert_eq!(plot_of(&f), Some(p));
        assert_eq!(crate::library::needs_from_header(&f), NEEDS);
        assert_eq!(crate::checker::poses_from_header(&f)[..3], ["plain", "open", "closed"]);
        // a revision changes one design and leaves the rest
        let reply = "// ---- design: b | log house ----\nfunction make(s){\n  s.barrel(1, 0, 1);\n}\n// ---- end of design ----";
        let g = designs_in(&replace_designs(&f, reply).unwrap());
        assert_eq!((g[0].clone(), g[1].code.as_str()), (d[0].clone(), "function make(s){\n  s.barrel(1, 0, 1);\n}"));
        assert!(replace_designs(&f, "function make(s){}").is_err() && replace_designs(&f, &reply.replace("design: b", "design: z")).is_err());
        // so does sending a whole design back exactly as it stands in the file
        assert_eq!(replace_designs(&f, &f).unwrap(), f);
        let (errors, _) = crate::checker::static_check(&f, &["hut".to_string()]);
        assert!(errors.is_empty(), "{errors:?}");
    }

    #[test]
    fn only_a_make_function_is_accepted() {
        assert!(clean("function make(s){ }").is_ok());
        assert!(clean("const {C} = STRUCTUREKIT;\nfunction make(s){ }").is_ok());
        assert!(clean("s.house({})").is_err());
        assert!(clean("function make(s){}\nfunction buildHut(seed){}").is_err());
    }

    #[test]
    fn bundled_examples_are_complete() {
        let dir = BUNDLED.get_dir("kit/examples").unwrap();
        assert!(dir.files().count() >= 6);
        for f in dir.files() {
            let e = parse_example(f.contents_utf8().unwrap());
            assert!(e.plot.is_some() && !e.tags.is_empty() && clean(&e.code).is_ok(), "{}", f.path().display());
        }
    }

    #[test]
    fn examples_match_the_request() {
        let all: Vec<Example> = BUNDLED.get_dir("kit/examples").unwrap().files().map(|f| parse_example(f.contents_utf8().unwrap())).collect();
        assert!(pick(&all, "a bakery shop with an awning", 1, 9000)[0].title.contains("butcher"));
        assert!(pick(&all, "a tall castle tower", 1, 9000)[0].title.contains("watchtower"));
        assert_eq!(pick(&all, "a mill", 2, 10).len(), 1);
    }
}
