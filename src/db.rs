//! SQLite job queue. Every step's state is written before and after it runs, so a crash,
//! reboot or Ctrl-C overnight loses at most the step that was running.

use anyhow::Result;
use rusqlite::{params, Connection, OptionalExtension};


pub struct Db { pub conn: Connection }

#[derive(Debug, Clone)]
pub struct Request {
    pub id: i64,
    pub prompt: String,
    pub name: Option<String>,
    pub kind: Option<String>,
    pub status: String,
    pub plan: Option<String>,
    pub code: Option<String>,
    pub review_round: i64,
}

#[derive(Debug, Clone)]
pub struct Job {
    pub id: i64,
    pub request_id: i64,
    pub stage: String,
    pub attempts: i64,
    pub last_error: Option<String>,
    pub last_output: Option<String>,
}

fn now() -> String { chrono::Local::now().format("%Y-%m-%d %H:%M:%S").to_string() }

impl Db {
    pub fn open(path: &std::path::Path) -> Result<Self> {
        let conn = Connection::open(path)?;
        conn.execute_batch(
            "PRAGMA journal_mode=WAL;
             CREATE TABLE IF NOT EXISTS requests(
               id INTEGER PRIMARY KEY, prompt TEXT NOT NULL, name TEXT, kind TEXT,
               status TEXT NOT NULL DEFAULT 'queued', plan TEXT, code TEXT, review_round INTEGER NOT NULL DEFAULT 0,
               created_at TEXT, updated_at TEXT);
             CREATE TABLE IF NOT EXISTS jobs(
               id INTEGER PRIMARY KEY, request_id INTEGER NOT NULL REFERENCES requests(id),
               stage TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', attempts INTEGER NOT NULL DEFAULT 0,
               last_error TEXT, last_output TEXT, created_at TEXT, updated_at TEXT);
             CREATE TABLE IF NOT EXISTS log(
               id INTEGER PRIMARY KEY, request_id INTEGER, stage TEXT, attempt INTEGER, model TEXT,
               seconds REAL, tokens INTEGER, ok INTEGER, message TEXT, at TEXT);",
        )?;
        Ok(Db { conn })
    }

    pub fn add_request(&self, prompt: &str, name: Option<&str>) -> Result<i64> {
        self.conn.execute(
            "INSERT INTO requests(prompt, name, created_at, updated_at) VALUES(?1, ?2, ?3, ?3)",
            params![prompt, name, now()],
        )?;
        let id = self.conn.last_insert_rowid();
        self.add_job(id, "plan")?;
        Ok(id)
    }

    pub fn name_taken(&self, name: &str, except: i64) -> Result<bool> {
        Ok(self.conn.query_row("SELECT COUNT(*) FROM requests WHERE name = ?1 AND id != ?2", params![name, except], |r| r.get::<_, i64>(0))? > 0)
    }

    pub fn add_job(&self, request_id: i64, stage: &str) -> Result<()> {
        self.conn.execute(
            "INSERT INTO jobs(request_id, stage, created_at, updated_at) VALUES(?1, ?2, ?3, ?3)",
            params![request_id, stage, now()],
        )?;
        Ok(())
    }

    /// Oldest pending step of the oldest unfinished request.
    pub fn next_job(&self) -> Result<Option<Job>> {
        Ok(self.conn.query_row(
            "SELECT j.id, j.request_id, j.stage, j.attempts, j.last_error, j.last_output FROM jobs j
             JOIN requests r ON r.id = j.request_id
             WHERE j.status = 'pending' AND r.status IN ('queued', 'working')
             ORDER BY r.id, j.id LIMIT 1",
            [],
            |r| Ok(Job { id: r.get(0)?, request_id: r.get(1)?, stage: r.get(2)?, attempts: r.get(3)?, last_error: r.get(4)?, last_output: r.get(5)? }),
        ).optional()?)
    }

    pub fn request(&self, id: i64) -> Result<Request> {
        Ok(self.conn.query_row(
            "SELECT id, prompt, name, kind, status, plan, code, review_round FROM requests WHERE id = ?1",
            [id],
            |r| Ok(Request { id: r.get(0)?, prompt: r.get(1)?, name: r.get(2)?, kind: r.get(3)?, status: r.get(4)?, plan: r.get(5)?, code: r.get(6)?, review_round: r.get(7)? }),
        )?)
    }

    pub fn set_request(&self, id: i64, field: &str, value: &dyn rusqlite::ToSql) -> Result<()> {
        // field names are fixed strings from this crate, never user input
        assert!(["name", "kind", "status", "plan", "code", "review_round"].contains(&field));
        self.conn.execute(&format!("UPDATE requests SET {field} = ?1, updated_at = ?2 WHERE id = ?3"), params![value, now(), id])?;
        Ok(())
    }

    pub fn job_done(&self, job: i64, output: &str) -> Result<()> {
        self.conn.execute("UPDATE jobs SET status='done', last_output=?1, updated_at=?2 WHERE id=?3", params![output, now(), job])?;
        Ok(())
    }

    /// Records a failed attempt; returns true if the step is now flagged (out of retries).
    pub fn job_failed(&self, job: &Job, error: &str, output: &str, max: u32) -> Result<bool> {
        let attempts = job.attempts + 1;
        let flagged = attempts >= max as i64;
        self.conn.execute(
            "UPDATE jobs SET attempts=?1, last_error=?2, last_output=?3, status=?4, updated_at=?5 WHERE id=?6",
            params![attempts, error, output, if flagged { "flagged" } else { "pending" }, now(), job.id],
        )?;
        if flagged { self.set_request(job.request_id, "status", &"flagged")?; }
        Ok(flagged)
    }

    pub fn log(&self, req: i64, stage: &str, attempt: i64, model: &str, secs: f64, tokens: u64, ok: bool, msg: &str) -> Result<()> {
        self.conn.execute(
            "INSERT INTO log(request_id, stage, attempt, model, seconds, tokens, ok, message, at) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9)",
            params![req, stage, attempt, model, secs, tokens as i64, ok as i64, msg, now()],
        )?;
        Ok(())
    }

    /// Puts a flagged request back in the queue, giving its stuck step fresh attempts.
    pub fn retry(&self, id: i64) -> Result<bool> {
        let n = self.conn.execute("UPDATE jobs SET status='pending', attempts=0 WHERE request_id=?1 AND status='flagged'", [id])?;
        if n > 0 { self.set_request(id, "status", &"working")?; }
        Ok(n > 0)
    }

    pub fn status_rows(&self) -> Result<Vec<(i64, String, String, String, String)>> {
        let mut st = self.conn.prepare(
            "SELECT r.id, COALESCE(r.name, '-'), r.status,
               COALESCE((SELECT stage || CASE WHEN status = 'flagged' THEN ' (stuck)' ELSE ' (try ' || (attempts + 1) || ')' END FROM jobs WHERE request_id = r.id AND status != 'done' ORDER BY id LIMIT 1), 'finished'),
               r.prompt FROM requests r ORDER BY r.id")?;
        let rows = st.query_map([], |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?, r.get(4)?)))?;
        Ok(rows.collect::<Result<_, _>>()?)
    }

    pub fn last_errors(&self, id: i64) -> Result<Vec<(String, String)>> {
        let mut st = self.conn.prepare("SELECT stage, message FROM log WHERE request_id=?1 AND ok=0 ORDER BY id DESC LIMIT 5")?;
        let rows = st.query_map([id], |r| Ok((r.get(0)?, r.get(1)?)))?;
        Ok(rows.collect::<Result<_, _>>()?)
    }
}
