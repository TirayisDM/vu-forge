//! Everything the model is told. Kept in one place so it is easy to tune.

use crate::config::Config;
use anyhow::{Context, Result};
use serde_json::{json, Value};

pub fn system(cfg: &Config) -> Result<String> {
    let brief = std::fs::read_to_string(cfg.path(&cfg.paths.brief)).context("reading the model brief")?;
    let mut s = String::from(
        "You are the 3D modeller for Villagers Unite, a fantasy RPG whose models follow the Drystone model brief below. \
         You write three.js r128 model code exactly in the brief's delivery format. You cannot see the model kit: instead, an \
         automatic checker loads your code in the kit's renderer, runs every pose and reports errors, mesh and triangle counts, \
         sizes and the lowest point, and may show you rendered views. Fix exactly what it reports.\n\
         Never ask questions; make sensible choices and state them in comments. Reply with code in one ```js block when asked for code, \
         and with JSON only when asked for JSON.\n\n===== MODEL BRIEF =====\n",
    );
    s += &brief;
    for ex in &cfg.paths.examples {
        let p = cfg.path(ex);
        let code = std::fs::read_to_string(&p).with_context(|| format!("reading example {}", p.display()))?;
        s += &format!("\n\n===== FINISHED EXAMPLE: {} =====\n```js\n{}\n```", p.file_name().unwrap().to_string_lossy(), code.trim());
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
         Step 2 of 2: now send the COMPLETE model file in the delivery format: the `// ===== MODEL: {name} =====` header comment \
         (with Size, Meshes, Triangles, Pivots, and a `// Poses: a, b, c.` line listing exactly the plan's poses), the constants, \
         `{name}Geos` (unchanged unless it has to change), `build{cap}(seed)` returning m = {{g, pivots..., seed}} with a THREE.Group \
         at every joint, every mesh using chickMat with castShadow = true, origin on the ground facing +z, and \
         `pose{cap}(m, pose, t, dt)` handling every pose. One ```js block."
    )
}

pub fn fix(report: &str) -> String {
    format!(
        "The checker ran your code and found problems:\n{report}\n\
         Fix every error (warnings too where you can) and send the complete code again in one ```js block."
    )
}

pub fn review_schema() -> Value {
    json!({
        "type": "object",
        "properties": {
            "verdict": {"type": "string", "enum": ["good", "fix"]},
            "issues": {"type": "array", "items": {"type": "string"}}
        },
        "required": ["verdict", "issues"]
    })
}

pub fn review(plan: &str, report: &str, has_image: bool) -> String {
    let look = if has_image {
        "The image shows four views of the first pose: top-left front, top-right side (from the left, -x), bottom-left back, \
         bottom-right three-quarter from above. The grey post beside it is 1.8 m tall, a villager's height, for scale. "
    } else {
        "No image is available, so judge from the measurements alone. "
    };
    format!(
        "Plan:\n{plan}\n\nChecker measurements:\n{report}\n{look}\
         Review the model against the plan: is the size right, does it read clearly as what was asked, are parts floating, \
         sunk into the ground, misplaced or missing? Only ask for a fix for real, visible problems. Reply with JSON: \
         verdict \"good\" or \"fix\", and a list of concrete issues."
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
