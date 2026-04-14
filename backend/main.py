from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import sqlite3
import uuid
from datetime import datetime, date, timedelta

app = FastAPI(title="TaskFlow API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = "taskflow.db"

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS tasks (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT DEFAULT '',
            priority TEXT DEFAULT 'medium',
            completed INTEGER DEFAULT 0,
            task_date TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()

init_db()

def row_to_dict(row):
    return {
        "id": row["id"],
        "title": row["title"],
        "description": row["description"],
        "priority": row["priority"],
        "completed": bool(row["completed"]),
        "task_date": row["task_date"],
        "created_at": row["created_at"],
    }

def calculate_streak():
    conn = get_db()
    rows = conn.execute(
        "SELECT task_date, COUNT(*) as total, SUM(completed) as done FROM tasks GROUP BY task_date"
    ).fetchall()
    conn.close()

    # Build a map of date -> fully completed or not
    date_map = {}
    for row in rows:
        total = row["total"]
        done = row["done"] or 0
        if total > 0 and done == total:
            date_map[row["task_date"]] = True  # fully done

    streak = 0
    check_date = date.today()

    # If today has tasks but not all done, still start checking from today
    # If today has no tasks at all, start from yesterday
    today_str = check_date.strftime("%Y-%m-%d")
    if today_str not in date_map:
        check_date -= timedelta(days=1)

    while True:
        date_str = check_date.strftime("%Y-%m-%d")
        if date_map.get(date_str):
            streak += 1
            check_date -= timedelta(days=1)
        else:
            break

    return streak

class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    priority: Optional[str] = "medium"
    task_date: str

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    completed: Optional[bool] = None
    task_date: Optional[str] = None

@app.get("/")
def root():
    return {"message": "TaskFlow API v2 with SQLite"}

@app.get("/api/tasks")
def get_tasks(task_date: Optional[str] = None):
    conn = get_db()
    if task_date:
        rows = conn.execute("SELECT * FROM tasks WHERE task_date = ? ORDER BY created_at", (task_date,)).fetchall()
    else:
        rows = conn.execute("SELECT * FROM tasks ORDER BY task_date, created_at").fetchall()
    conn.close()
    return [row_to_dict(r) for r in rows]

@app.get("/api/tasks/{task_id}")
def get_task(task_id: str):
    conn = get_db()
    row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Task not found")
    return row_to_dict(row)

@app.post("/api/tasks", status_code=201)
def create_task(task: TaskCreate):
    task_id = str(uuid.uuid4())
    created_at = datetime.utcnow().isoformat()
    conn = get_db()
    conn.execute(
        "INSERT INTO tasks (id, title, description, priority, completed, task_date, created_at) VALUES (?, ?, ?, ?, 0, ?, ?)",
        (task_id, task.title, task.description or "", task.priority or "medium", task.task_date, created_at)
    )
    conn.commit()
    row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    conn.close()
    return row_to_dict(row)

@app.patch("/api/tasks/{task_id}")
def update_task(task_id: str, update: TaskUpdate):
    conn = get_db()
    row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Task not found")
    fields, values = [], []
    if update.title is not None:
        fields.append("title = ?"); values.append(update.title)
    if update.description is not None:
        fields.append("description = ?"); values.append(update.description)
    if update.priority is not None:
        fields.append("priority = ?"); values.append(update.priority)
    if update.completed is not None:
        fields.append("completed = ?"); values.append(int(update.completed))
    if update.task_date is not None:
        fields.append("task_date = ?"); values.append(update.task_date)
    if fields:
        values.append(task_id)
        conn.execute(f"UPDATE tasks SET {', '.join(fields)} WHERE id = ?", values)
        conn.commit()
    row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    conn.close()
    return row_to_dict(row)

@app.delete("/api/tasks/{task_id}")
def delete_task(task_id: str):
    conn = get_db()
    conn.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
    conn.commit()
    conn.close()
    return {"message": "Task deleted"}

@app.get("/api/stats")
def get_stats(task_date: Optional[str] = None):
    conn = get_db()
    if task_date:
        rows = conn.execute("SELECT * FROM tasks WHERE task_date = ?", (task_date,)).fetchall()
    else:
        rows = conn.execute("SELECT * FROM tasks").fetchall()
    conn.close()
    total = len(rows)
    done = sum(1 for r in rows if r["completed"])
    streak = calculate_streak()
    return {
        "total": total,
        "done": done,
        "streak": streak,
        "percent": round((done / total) * 100) if total > 0 else 0
    }

@app.get("/api/calendar")
def get_calendar_data(year: int, month: int):
    month_str = f"{year}-{month:02d}"
    conn = get_db()
    rows = conn.execute(
        "SELECT task_date, COUNT(*) as total, SUM(completed) as done FROM tasks WHERE task_date LIKE ? GROUP BY task_date",
        (f"{month_str}%",)
    ).fetchall()
    conn.close()
    return {
        row["task_date"]: {
            "total": row["total"],
            "done": row["done"] or 0
        }
        for row in rows
    }