import os
import sys
import sqlite3
import json
import uuid
import subprocess
from datetime import datetime
from pathlib import Path
from flask import Flask, request, jsonify, send_from_directory, send_file

# ─── Yo'llar ──────────────────────────────────────────────────────────────────

BASE_DIR  = Path(__file__).parent          # to-do/
DIST_DIR  = BASE_DIR / "dist"              # to-do/dist/  (build natijasi)
def _resolve_db_path() -> str:
    raw = os.environ.get("DB_PATH", "")
    if raw:
        try:
            os.makedirs(os.path.dirname(os.path.abspath(raw)) or ".", exist_ok=True)
            return raw
        except (PermissionError, OSError):
            pass
    return str(BASE_DIR / "taskly.db")

DB_PATH = _resolve_db_path()
PORT      = int(os.environ.get("PORT", 3001))

# ─── Frontend build ───────────────────────────────────────────────────────────

def build_frontend():
    """npm run build — faqat dist/ yo'q bo'lsa yoki --build flag berilsa."""
    force = "--build" in sys.argv
    if DIST_DIR.exists() and not force:
        print("📦  dist/ mavjud — build o'tkazib yuborildi  (qayta build: --build)")
        return

    print("🔨  Frontend build boshlanmoqda...")
    result = subprocess.run(
        ["npm", "run", "build"],
        cwd=str(BASE_DIR),
        capture_output=False,   # terminalga chiqaradi
    )
    if result.returncode != 0:
        print("❌  Build xato! Ilova to'xtatildi.", file=sys.stderr)
        sys.exit(1)
    print("✅  Build tayyor →", DIST_DIR)

# ─── Flask ilovasi ────────────────────────────────────────────────────────────

app = Flask(__name__, static_folder=None)   # o'zimiz boshqaramiz

# ─── DB ───────────────────────────────────────────────────────────────────────

def get_db():
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA journal_mode=WAL")
    con.execute("PRAGMA foreign_keys=ON")
    return con


def init_db():
    con = get_db()
    con.executescript("""
        CREATE TABLE IF NOT EXISTS tasks (
            id           TEXT PRIMARY KEY,
            title        TEXT NOT NULL,
            description  TEXT NOT NULL DEFAULT '',
            due_date     TEXT,
            due_time     TEXT,
            priority     TEXT NOT NULL DEFAULT 'medium',
            category     TEXT NOT NULL DEFAULT '',
            tags         TEXT NOT NULL DEFAULT '[]',
            status       TEXT NOT NULL DEFAULT 'pending',
            subtasks     TEXT NOT NULL DEFAULT '[]',
            notes        TEXT NOT NULL DEFAULT '',
            created_at   TEXT NOT NULL,
            completed_at TEXT,
            ord          INTEGER NOT NULL DEFAULT 0
        );
        CREATE TABLE IF NOT EXISTS categories (
            id    TEXT PRIMARY KEY,
            name  TEXT NOT NULL,
            color TEXT NOT NULL DEFAULT '#6366f1',
            icon  TEXT NOT NULL DEFAULT 'tag'
        );
        CREATE TABLE IF NOT EXISTS settings (
            key   TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS daily_stats (
            date      TEXT PRIMARY KEY,
            completed INTEGER NOT NULL DEFAULT 0,
            total     INTEGER NOT NULL DEFAULT 0
        );
    """)
    count = con.execute("SELECT COUNT(*) FROM categories").fetchone()[0]
    if count == 0:
        con.executemany(
            "INSERT INTO categories (id, name, color, icon) VALUES (?, ?, ?, ?)",
            [
                ("work",     "Work",     "#6366f1", "briefcase"),
                ("personal", "Personal", "#10b981", "user"),
                ("health",   "Health",   "#ef4444", "heart"),
                ("learning", "Learning", "#f59e0b", "book"),
                ("finance",  "Finance",  "#3b82f6", "dollar-sign"),
            ]
        )
    con.commit()
    con.close()


def row_to_task(row):
    return {
        "id":          row["id"],
        "title":       row["title"],
        "description": row["description"],
        "dueDate":     row["due_date"],
        "dueTime":     row["due_time"],
        "priority":    row["priority"],
        "category":    row["category"],
        "tags":        json.loads(row["tags"]),
        "status":      row["status"],
        "subtasks":    json.loads(row["subtasks"]),
        "notes":       row["notes"],
        "createdAt":   row["created_at"],
        "completedAt": row["completed_at"],
        "order":       row["ord"],
    }

# ─── Static fayl serving (React SPA) ─────────────────────────────────────────

@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_frontend(path):
    # /api/* — API routelarga tegmaydi (pastda aniqlangan)
    full = DIST_DIR / path
    if path and full.exists() and full.is_file():
        return send_from_directory(str(DIST_DIR), path)
    # Barcha boshqa route → index.html (React Router uchun)
    return send_file(str(DIST_DIR / "index.html"))

# ─── Health ───────────────────────────────────────────────────────────────────

@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "timestamp": datetime.utcnow().isoformat()})

# ─── Tasks ────────────────────────────────────────────────────────────────────

@app.get("/api/tasks")
def get_tasks():
    con = get_db()
    rows = con.execute("SELECT * FROM tasks ORDER BY ord ASC, created_at DESC").fetchall()
    con.close()
    return jsonify([row_to_task(r) for r in rows])


@app.get("/api/tasks/<id>")
def get_task(id):
    con = get_db()
    row = con.execute("SELECT * FROM tasks WHERE id = ?", (id,)).fetchone()
    con.close()
    if not row:
        return jsonify({"error": "Task topilmadi"}), 404
    return jsonify(row_to_task(row))


@app.post("/api/tasks")
def create_task():
    data  = request.get_json() or {}
    title = (data.get("title") or "").strip()
    if not title:
        return jsonify({"error": "Title majburiy"}), 400
    task_id = str(uuid.uuid4())
    con = get_db()
    con.execute("""
        INSERT INTO tasks
            (id, title, description, due_date, due_time, priority,
             category, tags, status, subtasks, notes, created_at, completed_at, ord)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        task_id, title,
        data.get("description", ""),
        data.get("dueDate"),        data.get("dueTime"),
        data.get("priority", "medium"),
        data.get("category", ""),
        json.dumps(data.get("tags", [])),
        data.get("status", "pending"),
        json.dumps(data.get("subtasks", [])),
        data.get("notes", ""),
        datetime.utcnow().isoformat(),
        data.get("completedAt"),
        data.get("order", 0),
    ))
    con.commit()
    row = con.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    con.close()
    return jsonify(row_to_task(row)), 201


@app.put("/api/tasks/<id>")
def update_task(id):
    con = get_db()
    ex = con.execute("SELECT * FROM tasks WHERE id = ?", (id,)).fetchone()
    if not ex:
        con.close()
        return jsonify({"error": "Task topilmadi"}), 404
    data  = request.get_json() or {}
    title = (data.get("title") or ex["title"]).strip()
    if not title:
        con.close()
        return jsonify({"error": "Title bo'sh bo'lmasin"}), 400
    con.execute("""
        UPDATE tasks SET
            title=?, description=?, due_date=?, due_time=?,
            priority=?, category=?, tags=?, status=?,
            subtasks=?, notes=?, completed_at=?, ord=?
        WHERE id=?
    """, (
        title,
        data.get("description",  ex["description"]),
        data.get("dueDate",      ex["due_date"]),
        data.get("dueTime",      ex["due_time"]),
        data.get("priority",     ex["priority"]),
        data.get("category",     ex["category"]),
        json.dumps(data["tags"])      if "tags"     in data else ex["tags"],
        data.get("status",       ex["status"]),
        json.dumps(data["subtasks"]) if "subtasks" in data else ex["subtasks"],
        data.get("notes",        ex["notes"]),
        data.get("completedAt",  ex["completed_at"]),
        data.get("order",        ex["ord"]),
        id,
    ))
    con.commit()
    row = con.execute("SELECT * FROM tasks WHERE id = ?", (id,)).fetchone()
    con.close()
    return jsonify(row_to_task(row))


@app.patch("/api/tasks/<id>/toggle")
def toggle_task(id):
    con = get_db()
    row = con.execute("SELECT * FROM tasks WHERE id = ?", (id,)).fetchone()
    if not row:
        con.close()
        return jsonify({"error": "Task topilmadi"}), 404
    new_status   = "pending" if row["status"] == "completed" else "completed"
    completed_at = datetime.utcnow().isoformat() if new_status == "completed" else None
    con.execute("UPDATE tasks SET status=?, completed_at=? WHERE id=?",
                (new_status, completed_at, id))
    con.commit()
    updated = con.execute("SELECT * FROM tasks WHERE id = ?", (id,)).fetchone()
    con.close()
    return jsonify(row_to_task(updated))


@app.delete("/api/tasks/<id>")
def delete_task(id):
    con = get_db()
    result = con.execute("DELETE FROM tasks WHERE id=?", (id,))
    con.commit()
    con.close()
    if result.rowcount == 0:
        return jsonify({"error": "Task topilmadi"}), 404
    return jsonify({"success": True})


@app.delete("/api/tasks")
def clear_tasks():
    con = get_db()
    con.execute("DELETE FROM tasks")
    con.commit()
    con.close()
    return jsonify({"success": True})

# ─── Categories ───────────────────────────────────────────────────────────────

@app.get("/api/categories")
def get_categories():
    con = get_db()
    rows = con.execute("SELECT * FROM categories").fetchall()
    con.close()
    return jsonify([dict(r) for r in rows])


@app.post("/api/categories")
def create_category():
    data = request.get_json() or {}
    name = (data.get("name") or "").strip()
    if not name:
        return jsonify({"error": "Name majburiy"}), 400
    cat_id = str(uuid.uuid4())
    con = get_db()
    con.execute("INSERT INTO categories (id, name, color, icon) VALUES (?, ?, ?, ?)",
                (cat_id, name, data.get("color", "#6366f1"), data.get("icon", "tag")))
    con.commit()
    row = con.execute("SELECT * FROM categories WHERE id=?", (cat_id,)).fetchone()
    con.close()
    return jsonify(dict(row)), 201


@app.put("/api/categories/<id>")
def update_category(id):
    con = get_db()
    ex = con.execute("SELECT * FROM categories WHERE id=?", (id,)).fetchone()
    if not ex:
        con.close()
        return jsonify({"error": "Kategoriya topilmadi"}), 404
    data = request.get_json() or {}
    con.execute("UPDATE categories SET name=?, color=?, icon=? WHERE id=?", (
        data.get("name",  ex["name"]),
        data.get("color", ex["color"]),
        data.get("icon",  ex["icon"]),
        id,
    ))
    con.commit()
    row = con.execute("SELECT * FROM categories WHERE id=?", (id,)).fetchone()
    con.close()
    return jsonify(dict(row))


@app.delete("/api/categories/<id>")
def delete_category(id):
    con = get_db()
    result = con.execute("DELETE FROM categories WHERE id=?", (id,))
    con.commit()
    con.close()
    if result.rowcount == 0:
        return jsonify({"error": "Kategoriya topilmadi"}), 404
    return jsonify({"success": True})

# ─── Settings ─────────────────────────────────────────────────────────────────

SETTING_DEFAULTS = {
    "theme": "system", "firstDayOfWeek": "1", "timeFormat": "12h",
    "notifications": "true", "pomodoroFocusDuration": "25",
    "pomodoroShortBreak": "5", "pomodoroLongBreak": "15",
}

def load_settings(con):
    rows   = con.execute("SELECT key, value FROM settings").fetchall()
    merged = {**SETTING_DEFAULTS, **{r["key"]: r["value"] for r in rows}}
    return {
        "theme":                 merged["theme"],
        "firstDayOfWeek":        int(merged["firstDayOfWeek"]),
        "timeFormat":            merged["timeFormat"],
        "notifications":         merged["notifications"] == "true",
        "pomodoroFocusDuration": int(merged["pomodoroFocusDuration"]),
        "pomodoroShortBreak":    int(merged["pomodoroShortBreak"]),
        "pomodoroLongBreak":     int(merged["pomodoroLongBreak"]),
    }

@app.get("/api/settings")
def get_settings():
    con = get_db()
    result = load_settings(con)
    con.close()
    return jsonify(result)

@app.patch("/api/settings")
def update_settings():
    data = request.get_json() or {}
    con  = get_db()
    for key in SETTING_DEFAULTS:
        if key in data:
            con.execute(
                "INSERT INTO settings (key, value) VALUES (?, ?)"
                " ON CONFLICT(key) DO UPDATE SET value=excluded.value",
                (key, str(data[key]))
            )
    con.commit()
    result = load_settings(con)
    con.close()
    return jsonify(result)

# ─── Daily stats ──────────────────────────────────────────────────────────────

@app.get("/api/stats")
def get_stats():
    con  = get_db()
    rows = con.execute(
        "SELECT date, completed, total FROM daily_stats ORDER BY date DESC LIMIT 30"
    ).fetchall()
    con.close()
    return jsonify([dict(r) for r in rows])

@app.put("/api/stats/<date>")
def update_stats(date):
    data = request.get_json() or {}
    con  = get_db()
    con.execute(
        "INSERT INTO daily_stats (date, completed, total) VALUES (?, ?, ?)"
        " ON CONFLICT(date) DO UPDATE SET completed=excluded.completed, total=excluded.total",
        (date, data.get("completed", 0), data.get("total", 0))
    )
    con.commit()
    row = con.execute("SELECT * FROM daily_stats WHERE date=?", (date,)).fetchone()
    con.close()
    return jsonify(dict(row))

# ─── Ishga tushirish ──────────────────────────────────────────────────────────

if __name__ == "__main__":
    build_frontend()
    init_db()
    print(f"\n🚀  Taskly — http://localhost:{PORT}\n")
    app.run(host="0.0.0.0", port=PORT, debug=False)
else:
    # gunicorn / production: `gunicorn app:app`
    init_db()
