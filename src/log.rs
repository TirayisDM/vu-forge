//! Progress messages. The command line prints them; the desktop app also receives them
//! through a sink, along with a "changed" signal whenever the queue moves.

use std::sync::{Mutex, OnceLock};

type Sink = Box<dyn Fn(Event) + Send + Sync>;
static SINK: OnceLock<Mutex<Option<Sink>>> = OnceLock::new();

pub enum Event<'a> {
    Line(&'a str),
    Changed,
}

pub fn set_sink(f: impl Fn(Event) + Send + Sync + 'static) {
    *SINK.get_or_init(|| Mutex::new(None)).lock().unwrap() = Some(Box::new(f));
}

fn emit(e: Event) {
    if let Some(m) = SINK.get() {
        if let Ok(g) = m.lock() { if let Some(f) = g.as_ref() { f(e); } }
    }
}

pub fn say(s: &str) {
    for line in s.lines() { println!("{line}"); emit(Event::Line(line)); }
}

/// The queue or a request changed; the app refreshes its lists.
pub fn changed() { emit(Event::Changed); }

#[macro_export]
macro_rules! say {
    ($($t:tt)*) => { $crate::log::say(&format!($($t)*)) };
}
