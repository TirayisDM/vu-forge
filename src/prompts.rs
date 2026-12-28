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
            "notes": {"type": "string"}
        },
        "required": ["name", "title", "kind", "description", "size_m", "colours", "parts", "poses", "notes"]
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

pub fn review_schema() -> Value {
    json!({
        "type": "object",
        "properties": {
            "checks": {"type": "array", "items": {"type": "object", "properties": {
                "id": {"type": "string", "enum": REVIEW_CHECKS.iter().map(|c| c.0).collect::<Vec<_>>()},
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
