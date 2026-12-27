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
    /// For a candidate version: the request it belongs to, and its number (1, 2, ...).
    pub parent_id: Option<i64>,
    pub candidate: i64,
    /// Review score of the current code (checks passed), used to pick the best candidate.
    pub score: Option<f64>,
    /// For new designs of an existing model: what that model is and measures (JSON, see `ops::Base`).
    pub base: Option<String>,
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
        // columns added in v0.2; older databases get them here
        for (col, ty) in [("parent_id", "INTEGER"), ("candidate", "INTEGER NOT NULL DEFAULT 0"), ("score", "REAL"), ("base", "TEXT")] {
            let has: bool = conn.prepare("SELECT 1 FROM pragma_table_info('requests') WHERE name = ?1")?.exists([col])?;
            if !has { conn.execute_batch(&format!("ALTER TABLE requests ADD COLUMN {col} {ty};"))?; }
        }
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

    /// A revision of an existing model: starts at the `revise` step with the given code and plan.
    pub fn add_revision(&self, notes: &str, name: &str, kind: &str, plan: &str, code: &str) -> Result<i64> {
        self.conn.execute(
            "INSERT INTO requests(prompt, name, kind, plan, code, created_at, updated_at) VALUES(?1, ?2, ?3, ?4, ?5, ?6, ?6)",
            params![format!("revise: {notes}"), name, kind, plan, code, now()],
        )?;
        let id = self.conn.last_insert_rowid();
        self.add_job(id, "revise")?;
        Ok(id)
    }

    /// A candidate version of `parent`, sharing its plan; starts at the geometry step.
    pub fn add_candidate(&self, parent: &Request, n: i64) -> Result<i64> {
        self.conn.execute(
            "INSERT INTO requests(prompt, name, kind, plan, parent_id, candidate, status, created_at, updated_at) VALUES(?1, ?2, ?3, ?4, ?5, ?6, 'queued', ?7, ?7)",
            params![parent.prompt, parent.name, parent.kind, parent.plan, parent.id, n, now()],
        )?;
        let id = self.conn.last_insert_rowid();
        self.add_job(id, "geos")?;
        Ok(id)
    }

    /// One design of a kit building: a part of `parent` with its own plan, starting at the design step.
    pub fn add_design(&self, parent: &Request, n: i64, plan: &str) -> Result<i64> {
        self.conn.execute(
            "INSERT INTO requests(prompt, name, kind, plan, base, parent_id, candidate, status, created_at, updated_at) VALUES(?1, ?2, ?3, ?4, ?5, ?6, ?7, 'queued', ?8, ?8)",
            params![parent.prompt, parent.name, parent.kind, plan, parent.base, parent.id, n, now()],
        )?;
        let id = self.conn.last_insert_rowid();
        self.add_job(id, "design")?;
        Ok(id)
    }

    /// A request for new designs of an existing model.
    pub fn add_vary(&self, prompt: &str, name: &str, base: &str) -> Result<i64> {
        self.conn.execute("INSERT INTO requests(prompt, name, base, created_at, updated_at) VALUES(?1, ?2, ?3, ?4, ?4)", params![prompt, name, base, now()])?;
        let id = self.conn.last_insert_rowid();
        self.add_job(id, "plan")?;
        Ok(id)
    }

    pub fn candidates(&self, parent: i64) -> Result<Vec<Request>> {
        let ids: Vec<i64> = self.conn.prepare("SELECT id FROM requests WHERE parent_id = ?1 ORDER BY candidate")?
            .query_map([parent], |r| r.get(0))?.collect::<Result<_, _>>()?;
        ids.into_iter().map(|i| self.request(i)).collect()
    }

    /// The latest finished (or running) request for a model name, not counting candidates.
    pub fn latest_for_name(&self, name: &str) -> Result<Option<Request>> {
        let id: Option<i64> = self.conn.query_row(
            "SELECT id FROM requests WHERE name = ?1 AND parent_id IS NULL ORDER BY id DESC LIMIT 1", [name], |r| r.get(0)).optional()?;
        id.map(|i| self.request(i)).transpose()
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
               AND NOT (j.stage IN ('pick', 'gather') AND EXISTS (SELECT 1 FROM requests c WHERE c.parent_id = r.id AND c.status IN ('queued', 'working')))
             ORDER BY COALESCE(r.parent_id, r.id), r.id, j.id LIMIT 1",
            [],
            |r| Ok(Job { id: r.get(0)?, request_id: r.get(1)?, stage: r.get(2)?, attempts: r.get(3)?, last_error: r.get(4)?, last_output: r.get(5)? }),
        ).optional()?)
    }

    pub fn request(&self, id: i64) -> Result<Request> {
        Ok(self.conn.query_row(
            "SELECT id, prompt, name, kind, status, plan, code, review_round, parent_id, candidate, score, base FROM requests WHERE id = ?1",
            [id],
            |r| Ok(Request { id: r.get(0)?, prompt: r.get(1)?, name: r.get(2)?, kind: r.get(3)?, status: r.get(4)?, plan: r.get(5)?, code: r.get(6)?,
                review_round: r.get(7)?, parent_id: r.get(8)?, candidate: r.get(9)?, score: r.get(10)?, base: r.get(11)? }),
        )?)
    }

    pub fn set_request(&self, id: i64, field: &str, value: &dyn rusqlite::ToSql) -> Result<()> {
        // field names are fixed strings from this crate, never user input
        assert!(["name", "kind", "status", "plan", "code", "review_round", "score"].contains(&field));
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
        // a stuck candidate doesn't stop its siblings; the pick step just ignores it
        Ok(flagged)
    }

    pub fn log(&self, req: i64, stage: &str, attempt: i64, model: &str, secs: f64, tokens: u64, ok: bool, msg: &str) -> Result<()> {
        self.conn.execute(
            "INSERT INTO log(request_id, stage, attempt, model, seconds, tokens, ok, message, at) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9)",
            params![req, stage, attempt, model, secs, tokens as i64, ok as i64, msg, now()],
        )?;
        Ok(())
    }

    /// Puts a stuck request back in the queue, giving its stuck steps (and its versions' stuck steps) fresh attempts.
    pub fn retry(&self, id: i64) -> Result<bool> {
        let n = self.conn.execute(
            "UPDATE jobs SET status='pending', attempts=0 WHERE status='flagged' AND request_id IN (SELECT id FROM requests WHERE id=?1 OR parent_id=?1)", [id])?;
        self.conn.execute("UPDATE requests SET status='working' WHERE status='flagged' AND parent_id=?1", [id])?;
        // a request whose versions all got stuck needs its last step again
        let has_kids: bool = self.conn.prepare("SELECT 1 FROM requests WHERE parent_id=?1")?.exists([id])?;
        let last: String = self.conn.query_row("SELECT stage FROM jobs WHERE request_id=?1 AND stage IN ('pick', 'gather') ORDER BY id DESC LIMIT 1", [id], |r| r.get(0)).optional()?.unwrap_or_else(|| "pick".into());
        let pick_pending: bool = self.conn.prepare("SELECT 1 FROM jobs WHERE request_id=?1 AND stage IN ('pick', 'gather') AND status='pending'")?.exists([id])?;
        let revived = n > 0 || (has_kids && !pick_pending);
        if has_kids && !pick_pending && n > 0 { self.add_job(id, &last)?; }
        if revived && n > 0 { self.set_request(id, "status", &"working")?; }
        Ok(n > 0)
    }

    pub fn status_rows(&self) -> Result<Vec<(i64, String, String, String, String)>> {
        let mut st = self.conn.prepare(
            r#"SELECT r.id, CASE WHEN r.parent_id IS NULL THEN COALESCE(r.name, '-') WHEN r.plan LIKE '%"kit_design"%' THEN '  └ design ' || r.candidate ELSE '  └ version ' || r.candidate END, r.status,
               COALESCE((SELECT stage || CASE WHEN status = 'flagged' THEN ' (stuck)' ELSE ' (try ' || (attempts + 1) || ')' END FROM jobs WHERE request_id = r.id AND status != 'done' ORDER BY id LIMIT 1), 'finished'),
               CASE WHEN r.parent_id IS NULL THEN r.prompt ELSE COALESCE('review score ' || r.score, '') END
             FROM requests r ORDER BY COALESCE(r.parent_id, r.id), r.id"#)?;
        let rows = st.query_map([], |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?, r.get(4)?)))?;
        Ok(rows.collect::<Result<_, _>>()?)
    }

    /// Review problems logged for this request alone (not its candidates).
    pub fn review_issues(&self, id: i64) -> Result<Vec<String>> {
        let mut st = self.conn.prepare("SELECT message FROM log WHERE request_id=?1 AND stage='review' AND ok=0 ORDER BY id")?;
        let rows = st.query_map([id], |r| r.get(0))?;
        Ok(rows.collect::<Result<_, _>>()?)
    }

    /// Every request with its current step (stage, step status, attempts), oldest first, candidates after their parent.
    pub fn overview(&self) -> Result<Vec<(Request, Option<(String, String, i64)>)>> {
        let ids: Vec<i64> = self.conn.prepare("SELECT id FROM requests ORDER BY COALESCE(parent_id, id), id")?
            .query_map([], |r| r.get(0))?.collect::<Result<_, _>>()?;
        ids.into_iter().map(|id| {
            let step = self.conn.query_row(
                "SELECT stage, status, attempts FROM jobs WHERE request_id = ?1 AND status != 'done' ORDER BY id LIMIT 1",
                [id], |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?))).optional()?;
            Ok((self.request(id)?, step))
        }).collect()
    }

    /// Takes a request (and its candidate versions) out of the queue.
    pub fn cancel(&self, id: i64) -> Result<()> {
        self.conn.execute("UPDATE requests SET status='cancelled', updated_at=?2 WHERE (id=?1 OR parent_id=?1) AND status IN ('queued','working','flagged')", params![id, now()])?;
        Ok(())
    }

    pub fn last_errors(&self, id: i64) -> Result<Vec<(String, String)>> {
        let mut st = self.conn.prepare("SELECT stage, message FROM log WHERE (request_id=?1 OR request_id IN (SELECT id FROM requests WHERE parent_id=?1)) AND ok=0 ORDER BY id DESC LIMIT 5")?;
        let rows = st.query_map([id], |r| Ok((r.get(0)?, r.get(1)?)))?;
        Ok(rows.collect::<Result<_, _>>()?)
    }
}
