# TaskFlow — Task Manager App

A full-stack task manager with a **React** frontend and **Python (FastAPI)** backend, matching the purple-themed UI from the screenshot.

---

## Project Structure

```
taskflow/
├── backend/
│   ├── main.py          # FastAPI server
│   └── requirements.txt
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── App.css
        ├── api/tasks.js
        └── hooks/useTasks.js
```

---

## Prerequisites

- **Python** 3.9 or higher → https://python.org
- **Node.js** 18 or higher → https://nodejs.org

---

## Setup & Run

### Step 1 — Start the Python Backend

Open a terminal and run:

```bash
cd taskflow/backend

# Create a virtual environment
python -m venv venv

# Activate it
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload --port 8000
```

The API will be live at: http://localhost:8000
Interactive API docs: http://localhost:8000/docs

---

### Step 2 — Start the React Frontend

Open a **second terminal** and run:

```bash
cd taskflow/frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The app will open at: http://localhost:3000

---

## Features

- **Add tasks** with title, optional description, and priority (High/Medium/Low)
- **Complete tasks** by clicking the circle checkbox
- **Edit tasks** inline — click the pencil icon on hover
- **Delete tasks** with the trash icon on hover
- **Filter tasks** — All / Active / Done tabs
- **Stats dashboard** — Total, Done, Streak counters
- **Progress bar** — shows % complete in real time
- **Priority dots** — Red (High), Yellow (Medium), Green (Low)

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/tasks | List all tasks |
| POST | /api/tasks | Create a task |
| PATCH | /api/tasks/{id} | Update a task |
| DELETE | /api/tasks/{id} | Delete a task |
| GET | /api/stats | Get task statistics |

---

## Build for Production

```bash
# Build frontend
cd frontend
npm run build
# Output goes to frontend/dist/

# Run backend in production mode
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000
```

---

## Notes

- Tasks are stored **in-memory** by default. Restart the backend and they reset.
- For persistent storage, replace the `tasks_db` dict in `main.py` with SQLite or PostgreSQL.
- The frontend proxies `/api` requests to `localhost:8000` via Vite config.
