//! Everything the model is told. Kept in one place so it is easy to tune.

use crate::config::Config;
use anyhow::{Context, Result};
use serde_json::{json, Value};

/// The system prompt: role, brief, optional helpers description, and the example models for this request.
pub fn system(cfg: &Config, examples: &[(String, String)], helpers: Option<&str>, catalogue: Option<&str>) -> Result<String> {
    let brief = std::fs::read_to_string(cfg.path(&cfg.paths.brief)).context("reading the model brief")?;
    let mut s = String::from(
        "You are the 3D modeller for Villagers Unite, a fantasy RPG whose models follow the Drystone model brief below. \
         You write three.js r128 model code exactly in the brief's delivery format. You cannot see the model kit: instead, an \
         automatic checker loads your code in the kit's renderer, runs every pose and reports errors, mesh and triangle counts, \
         sizes, the lowest point, which parts move in each pose, and parts that float, and a reviewer looks at rendered views of every pose. \
         Fix exactly what they report.\n\
         Never ask questions; make sensible choices and state them in comments. Reply with code in one ```js block when asked for code, \
         and with JSON only when asked for JSON.\n\n===== MODEL BRIEF =====\n",
    );
    s += &brief;
    if let Some(h) = helpers {
        s += &format!(
            "\n\n===== SHARED HELPERS =====\nTo save effort, write the line `{}` as the first line inside your `<name>Geos` function. \
             vu-forge replaces it with the code below before checking, so the delivered file stays self-contained. Then use these helpers \
             instead of writing your own, and do not declare any of these names yourself:\n```js\n{}\n```",
            crate::library::HELPERS_MARKER, h.trim()
        );
    }
    if let Some(c) = catalogue {
        s += &format!("\n\n===== MODELS THAT ALREADY EXIST (match their scale; don't duplicate them) =====\n{c}");
    }
    for (name, code) in examples {
        s += &format!("\n\n===== FINISHED EXAMPLE: {name} =====\n```js\n{}\n```", code.trim());
    }
    Ok(s)
}

/// The system prompt for a building written with the building kit. The brief is left out on purpose: its
/// file format is for models written from nothing, and vu-forge writes that part here.
pub fn kit_system(reference: &str, examples: &[crate::kit::Example]) -> String {
    let mut s = String::from(
        "You are the building designer for Villagers Unite, a cozy fantasy village game with low-poly, flat-shaded three.js models. \
         You design buildings with a building kit. An automatic checker builds what you write, measures it and reports errors, and a reviewer \
         compares pictures of it with the finished buildings. Fix exactly what they report.\n\
         What makes a finished building: walls of real courses, boards or timbers with framed windows and a hinged door; a tiled or thatched roof \
         that hangs over the walls; a silhouette of its own (a tower, a porch, a jettied storey, an unusual roof); two or three colours that belong \
         together; and a few things outside that tell what it is for. Bare, it has 2,000 to 10,000 triangles, which the kit's parts give by themselves.\n\
         Never ask questions; make sensible choices. Reply with code in one ```js block when asked for code, and with JSON only when asked for JSON.\n\n\
         ===== THE BUILDING KIT =====\n",
    );
    s += reference.trim();
    for e in examples {
        s += &format!("\n\n===== FINISHED EXAMPLE: {}{} =====\n```js\n{}\n```", e.title,
            e.plot.map(|p| format!(" Plot {:.1} x {:.1} m.", p.width(), p.depth())).unwrap_or_default(), e.code);
    }
    s
}

pub fn plan_schema() -> Value {
    json!({
        "type": "object",
        "properties": {
            "name": {"type": "string", "description": "model prefix: lowercase first letter, letters and digits only, e.g. well or oxCart"},
            "title": {"type": "string"},
            "kind": {"type": "string", "enum": ["creature", "large_creature", "prop", "building"]},
            "description": {"type": "string"},
            "size_m": {"type": "object", "properties": {"length": {"type": "number"}, "height": {"type": "number"}, "width": {"type": "number"}}, "required": ["length", "height", "width"]},
            "colours": {"type": "string"},
            "parts": {"type": "array", "items": {"type": "object", "properties": {
                "name": {"type": "string"}, "description": {"type": "string"}, "moves": {"type": "boolean"}, "pivot": {"type": "string"}
            }, "required": ["name", "description", "moves", "pivot"]}},
            "poses": {"type": "array", "items": {"type": "string"}},
            "plot_m": {"type": "object", "description": "buildings only: the ground it may use, with room in front of the door", "properties": {"width": {"type": "number"}, "depth": {"type": "number"}}, "required": ["width", "depth"]},
            "designs": {"type": "array", "description": "buildings only; an empty list for anything else", "items": {"type": "object", "properties": {
                "label": {"type": "string", "description": "two to four words, e.g. thatched corner shop"}, "idea": {"type": "string"}
            }, "required": ["label", "idea"]}},
            "notes": {"type": "string"}
        },
        "required": ["name", "title", "kind", "description", "size_m", "colours", "parts", "poses", "plot_m", "designs", "notes"]
    })
}

pub fn revise(notes: &str, code: &str) -> String {
    format!(
        "Here is an existing model:\n```js\n{code}\n```\n\nRevise it according to these notes from the game's designer:\n{notes}\n\n\
         Keep everything else as it is (names, pivots, poses, size) unless the notes ask for a change. Send the complete model file in one ```js block."
    )
}

pub fn variant_nudge(n: i64, of: u32) -> String {
    if of <= 1 || n == 0 { return String::new(); }
    format!(
        "\n\nThis is version {n} of {of} being made of this model, and the best one will be kept. {}",
        if n == 1 { "Make the most faithful version of the plan." } else { "Make your own design choices (proportions, construction, details, shades) rather than the most obvious ones, while still following the plan." }
    )
}

pub fn plan(request: &str) -> String {
    format!(
        "New model request:\n\"{request}\"\n\n\
         Plan the model before any code is written. Decide its prefix name, kind (creature, large_creature, prop or building), \
         real-world size in metres, colours, and the parts: one entry per merged geometry, saying whether it moves and where its \
         pivot sits (for rigid parts, \"none\"). Keep within the brief's mesh budget for that kind. List the poses (lowercase single words; \
         props and buildings may have states such as open/closed instead; always at least one). Reply with JSON only."
    )
}

/// Added to the plan prompt when buildings are made with the kit.
pub fn plan_designs(n: usize) -> String {
    format!(
        "\n\nIf it is a building (anything people put up that stays where it is: a house, shop, stall, workshop, mill, tower, bridge, pen, wall), \
         it is made in {n} different design(s) on one plot, each dressed for the four seasons by vu-forge. Then set kind to building and fill in:\n\
         - plot_m: the ground all designs share. A house or shop is 6 to 9 m wide and 6 to 10 m deep including 1.5 m in front of the door; a stall 3 x 3; a tower 5 x 5; a yard 10 x 14.\n\
         - designs: exactly {n}. For each a short label and an idea of 40 to 80 words: the outline (storeys, roof shape, tower, wing, porch), what the walls and roof \
         are made of, its colours, where the door and windows are, and three or four things outside that show what it is for. The {n} must differ in outline and \
         material, not only in colour, so that one can tell them apart from far away. All must clearly be the thing that was asked for.\n\
         - parts and poses: leave short; doors, gates, wheels and seasons are added by the kit.\n\
         For anything else, leave designs empty and set plot_m to its length and width."
    )
}

/// Added to the plan prompt for new designs of a finished model.
pub fn plan_vary(base: &crate::ops::Base, n: usize) -> String {
    let doors: Vec<String> = base.pivots.iter().filter(|(k, _)| k.to_lowercase().contains("door") || k.to_lowercase().contains("gate"))
        .map(|(k, p)| format!("{k} hinged at x {:.1}, z {:.1}", p[0], p[2])).collect();
    format!(
        "\n\nThese are new designs of a finished model, to stand on exactly the same ground:\n- the original: {}\n- it measures {:.1} x {:.1} x {:.1} m (width, height, depth)\n\
         - its plot: x {:.1} to {:.1}, z {:.1} to {:.1}, so plot_m is {:.1} x {:.1}\n{}\
         Set kind to building. Make exactly {n} designs. Keep what the original is for, its height within about a quarter, and its door on the same side and near the same place, \
         so the game's paths still fit. Change the outline, the materials and the details: none may look like the original.",
        base.description, base.size[0], base.size[1], base.size[2], base.plot.x0, base.plot.x1, base.plot.z0, base.plot.z1, base.plot.width(), base.plot.depth(),
        if doors.is_empty() { String::new() } else { format!("- its door or gate: {}\n", doors.join("; ")) }
    )
}

/// Tells the model what the picture that comes with a message is.
pub const STYLE_PICTURE: &str = "\n\nThe picture shows finished buildings from the game. Match their amount of detail and their feel; do not copy them.";

pub fn design(plan: &Value, plot: &crate::checker::Plot) -> String {
    let get = |k: &str| plan[k].as_str().unwrap_or("").trim().to_string();
    let others: Vec<&str> = plan["others"].as_array().map(|a| a.iter().filter_map(Value::as_str).collect()).unwrap_or_default();
    format!(
        "Design this building: {}\n{}\nColours: {}\n\nTHIS DESIGN: {}\n{}\n\n\
         The plot runs from x {:.2} to {:.2} and from z {:.2} to {:.2} (front). Planned size: {:.1} m wide, {:.1} m tall, {:.1} m deep.{}{}\n\n\
         First settle the numbers: the size of each house or tower and where its middle is, then the places of the door and windows along each wall so nothing overlaps. \
         Then write `function make(s){{ ... }}` with the kit, 15 to 40 lines, short comments. One ```js block and nothing else.",
        get("title"), get("description"), get("colours"), plan["design"]["label"].as_str().unwrap_or(""), plan["design"]["idea"].as_str().unwrap_or(""),
        plot.x0, plot.x1, plot.z0, plot.z1,
        plan["size_m"]["length"].as_f64().unwrap_or(plot.width()), plan["size_m"]["height"].as_f64().unwrap_or(5.0), plan["size_m"]["width"].as_f64().unwrap_or(plot.depth()),
        if others.is_empty() { String::new() } else { format!("\nThe other designs on this plot, which this one must not look like: {}.", others.join(", ")) },
        if get("notes").is_empty() { String::new() } else { format!("\nNotes: {}", get("notes")) }
    )
}

pub fn fix_design(report: &str) -> String {
    format!(
        "The checker ran your design and found problems:\n{report}\n\
         Fix every error (warnings too where you can), keep what was right, and send the whole `function make(s){{ ... }}` again in one ```js block."
    )
}

/// The reviewer's checklist for kit buildings.
pub const KIT_CHECKS: &[(&str, &str)] = &[
    ("identity", "It reads at once as what was asked for, and as the design described in the plan."),
    ("detail", "It has as much detail as the finished buildings in the last picture: no large bare walls, no plain boxes."),
    ("outline", "It has a silhouette of its own; the proportions are believable next to the 1.8 m post."),
    ("openings", "The door stands on the ground (or on a floor one can reach) and is not blocked. Windows sit whole in their walls, and none overlaps a door, a post, a corner, a roof or another window."),
    ("roof", "The roof covers the walls with no gaps; chimneys, dormers and towers meet it without floating or sticking out wrongly."),
    ("grounded", "Nothing floats in the air or sinks into the ground."),
    ("no_clipping", "No part pokes through another part where it shouldn't."),
    ("purpose", "The things outside show what the building is for, stand where people would put them, and leave the way to the door free."),
    ("seasons", "Spring, summer, autumn and winter each look different, and their flowers, wood piles and snow lie in sensible places."),
    ("colour", "Muted natural colours that belong together, with one or two painted accents."),
];

pub fn review_design(plan: &str, report: &str, poses: &[String], style: bool) -> String {
    let look = if poses.is_empty() { "No images are available, so judge from the measurements alone, and only fail a check when the numbers show it.".to_string() } else {
        format!("There is one image per pose, in this order: {}. Each is a 2x2 grid of the same moment: top-left front, top-right left side, bottom-left back, \
                 bottom-right three-quarter from above. The grey post is 1.8 m tall, a villager's height.{}", poses.join(", "),
                 if style { " The last image shows other, finished buildings of the game, only to compare the amount of detail with." } else { "" })
    };
    let checks: String = KIT_CHECKS.iter().map(|(id, what)| format!("- {id}: {what}\n")).collect();
    format!(
        "Plan:\n{plan}\n\nChecker measurements:\n{report}\n{look}\n\n\
         You are a strict reviewer. Go through every check below and set pass to true only if you can see it is right.\n{checks}\n\
         For each failed check, add a concrete fix to issues: which part, what is wrong, and what to change (with a place or a size in metres). Reply with JSON only."
    )
}

pub fn apply_design_review(issues: &[String], code: &str) -> String {
    format!(
        "Current design:\n```js\n{code}\n```\nA review found these problems:\n- {}\n\nFix them, keep everything else, and send the whole `function make(s){{ ... }}` in one ```js block.",
        issues.join("\n- ")
    )
}

/// The system prompt for the integration note of a kit building.
pub const KIT_NOTE_SYSTEM: &str = "You write short integration notes, in Markdown, for the developer who puts finished buildings into the game Villagers Unite \
    (three.js r128, metres, y up, the front faces +z). About this kind of file: `build<Name>(seed, design)` returns m = {g, ...}; design 1 and up are the designs, 0 the original if there is one. \
    `pose<Name>(m, pose, t, dt)` takes plain, spring, summer, autumn or winter (the season stays until another is given), open and closed (doors and gates swing), \
    working and still (wheels and sails), and state (the game sets m.season and m.open itself). Doors and other moving parts are in m.parts by name, places of doors and windows in m.places. \
    The files named in its header must be loaded first, in that order. Say what each design is, its plot and height, its moving parts and poses, and what the game must provide. Do not invent anything else.";

pub fn revise_kit(notes: &str, code: &str) -> String {
    format!(
        "Here is a finished building file. It holds one or more designs, each a `function make(s)` between a `// ---- design:` line and a `// ---- end of design ----` line:\n```js\n{code}\n```\n\n\
         Revise it according to these notes from the game's designer:\n{notes}\n\n\
         Send only the designs that change, whole, each with its own `// ---- design: id | label ----` line above it and `// ---- end of design ----` below it, in one ```js block. \
         Between those lines put just `function make(s){{ ... }}`. Designs you don't send stay as they are."
    )
}

pub fn geos(plan: &str, name: &str) -> String {
    format!(
        "Here is the agreed plan:\n{plan}\n\n\
         Step 1 of 2: write ONLY the constants object `{upper}` (optional) and the function `{name}Geos()`. \
         It must be callable with no arguments (giving the default variant), cached, build every part in the plan as one merged BufferGeometry with a per-vertex `color` attribute and \
         `userData.shared = true`, and return them as an object keyed by part name. Use only THREE, col, mulberry. Put any helper \
         (merge, box, strut...) inside the function, as the examples do. No build or pose function yet. One ```js block.",
        upper = name.to_uppercase()
    )
}

pub fn rig(plan: &str, name: &str, geos_code: &str) -> String {
    let cap = crate::checker::cap_first(name);
    format!(
        "Plan:\n{plan}\n\nThis geometry code passed the checker:\n```js\n{geos_code}\n```\n\n\
         Step 2 of 2: send ONLY these, in one ```js block: the `// ===== MODEL: {name} =====` header comment \
         (with Size, Meshes, Triangles, Pivots, and a `// Poses: a, b, c.` line listing exactly the plan's poses), then \
         `build{cap}(seed)` returning m = {{g, pivots..., seed}} with a THREE.Group at every joint, every mesh using chickMat with \
         castShadow = true, origin on the ground facing +z, and `pose{cap}(m, pose, t, dt)` handling every pose. \
         Do NOT repeat the constants or `{name}Geos`: vu-forge puts them between your header and your functions. \
         (Only if the geometry itself must change, send the whole file instead.)"
    )
}

pub fn fix(report: &str) -> String {
    format!(
        "The checker ran your code and found problems:\n{report}\n\
         Fix every error (warnings too where you can) and send the complete code again in one ```js block."
    )
}

/// The reviewer's checklist. Every item must be answered; any failed item means a fix.
pub const REVIEW_CHECKS: &[(&str, &str)] = &[
    ("size", "The measured size matches the plan and looks right next to the 1.8 m post."),
    ("identity", "From every view it reads clearly as what was asked for; the silhouette carries it."),
    ("grounded", "Nothing floats in the air or sinks into the ground (unless the plan says so)."),
    ("no_clipping", "No part pokes through another part where it shouldn't."),
    ("attached", "In EVERY pose, parts that are connected stay connected: ropes, chains, handles, straps and held items follow what they hang from or are held by (a rope must shorten or move with a bucket it holds)."),
    ("poses", "Each pose looks different from the others where it should, and matches its name."),
    ("parts", "Every part listed in the plan is present."),
    ("rig", "Anything that moves in any pose is its own mesh in its own pivot group, not merged into a static mesh."),
    ("meshes", "Mesh count fits the brief: creatures 7 to 10, props 1 to 3 plus one per moving part, buildings as few as possible."),
    ("colour", "Muted natural colours, 2 to 4 close shades per material, key markings readable."),
];

pub fn review_schema(checks: &[(&str, &str)]) -> Value {
    json!({
        "type": "object",
        "properties": {
            "checks": {"type": "array", "items": {"type": "object", "properties": {
                "id": {"type": "string", "enum": checks.iter().map(|c| c.0).collect::<Vec<_>>()},
                "pass": {"type": "boolean"},
                "note": {"type": "string"}
            }, "required": ["id", "pass", "note"]}},
            "issues": {"type": "array", "items": {"type": "string"}}
        },
        "required": ["checks", "issues"]
    })
}

pub fn review(plan: &str, report: &str, image_poses: &[String]) -> String {
    let look = if image_poses.is_empty() {
        "No images are available, so judge from the measurements alone, and only fail a check when the numbers show it.".to_string()
    } else {
        format!(
            "There is one image per pose, in this order: {}. Each image is a 2x2 grid of the same moment: top-left front, \
             top-right left side, bottom-left back, bottom-right three-quarter from above. The grey post is 1.8 m tall, a villager's height.",
            image_poses.join(", ")
        )
    };
    let checks: String = REVIEW_CHECKS.iter().map(|(id, what)| format!("- {id}: {what}\n")).collect();
    format!(
        "Plan:\n{plan}\n\nChecker measurements:\n{report}\n{look}\n\n\
         You are a strict reviewer. Go through every check below and set pass to true only if you can see it is right, \
         comparing the poses with each other. Use the 'moved vs the first pose' lists: a part that should move in a pose but is \
         not listed did not move.\n{checks}\n\
         For each failed check, add a concrete fix to issues (which part, what is wrong, what it should do). Reply with JSON only."
    )
}

pub fn apply_review(issues: &[String], code: &str) -> String {
    format!(
        "Current model:\n```js\n{code}\n```\nA review found these problems:\n- {}\n\nFix them and send the complete model file in one ```js block.",
        issues.join("\n- ")
    )
}

pub fn note(plan: &str, report: &str, code: &str) -> String {
    format!(
        "Plan:\n{plan}\n\nFinal code:\n```js\n{code}\n```\n\nChecker measurements:\n{report}\n\
         Write the integration note for the game session in Markdown, following the brief's Integration note section: real size \
         (m and ft) and footprint, every pivot and its rotation axes, every pose (with travel speed for gaits), extra groups, and \
         anything the game must provide. Do not write a 'what was checked' section; it is added automatically. Markdown only, no code block around it."
    )
}

/// Pulls the code out of a reply: the longest ```js block, or the whole reply if it is bare code.
pub fn extract_code(reply: &str) -> Option<String> {
    let re = regex::Regex::new(r"(?s)```(?:js|javascript)?[ \t]*\r?\n(.*?)```").unwrap();
    let best = re.captures_iter(reply).map(|c| c[1].to_string()).max_by_key(|s| s.len());
    best.or_else(|| reply.contains("function ").then(|| reply.trim().to_string()))
        .map(|s| s.trim().to_string() + "\n")
}

/// Pulls JSON out of a reply even if the model wrapped it in a code block or prose.
pub fn extract_json(reply: &str) -> Option<Value> {
    if let Ok(v) = serde_json::from_str(reply.trim()) { return Some(v); }
    let (a, b) = (reply.find('{')?, reply.rfind('}')?);
    serde_json::from_str(&reply[a..=b]).ok()
}
