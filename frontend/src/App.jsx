import { useState } from "react";
import { useTasks, useCalendar } from "./hooks/useTasks";
import "./App.css";

const PRIORITY_CONFIG = {
  high:   { color: "#ef4444", label: "High" },
  medium: { color: "#f59e0b", label: "Medium" },
  low:    { color: "#22c55e", label: "Low" },
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function toDateStr(y, m, d) {
  return `${y}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
}

function PriorityDot({ priority }) {
  return <span className="priority-dot" style={{ background: PRIORITY_CONFIG[priority]?.color || "#f59e0b" }} />;
}

function StatCard({ icon, value, label }) {
  return (
    <div className="stat-card">
      <span className="stat-icon">{icon}</span>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

function TaskItem({ task, onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDesc, setEditDesc] = useState(task.description);
  const [editPriority, setEditPriority] = useState(task.priority);

  const handleSave = async () => {
    await onEdit(task.id, { title: editTitle, description: editDesc, priority: editPriority });
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="task-item editing">
        <div className="edit-fields">
          <input className="edit-input" value={editTitle} onChange={e => setEditTitle(e.target.value)} placeholder="Task title" />
          <input className="edit-input" value={editDesc} onChange={e => setEditDesc(e.target.value)} placeholder="Description (optional)" />
          <select className="edit-select" value={editPriority} onChange={e => setEditPriority(e.target.value)}>
            <option value="high">High priority</option>
            <option value="medium">Medium priority</option>
            <option value="low">Low priority</option>
          </select>
          <div className="edit-actions">
            <button className="btn-save" onClick={handleSave}>Save</button>
            <button className="btn-cancel" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`task-item ${task.completed ? "completed" : ""}`}>
      <span className="drag-handle">⋮⋮</span>
      <button className={`check-btn ${task.completed ? "checked" : ""}`} onClick={() => onToggle(task.id, !task.completed)}>
        {task.completed && (
          <svg viewBox="0 0 12 12" width="12" height="12" fill="none">
            <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </button>
      <PriorityDot priority={task.priority} />
      <div className="task-content">
        <span className="task-title">{task.title}</span>
        {task.description && <span className="task-desc">{task.description}</span>}
      </div>
      <div className="task-actions">
        <button className="icon-btn" onClick={() => setEditing(true)} title="Edit">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M11 2l3 3-8 8H3v-3l8-8z"/>
          </svg>
        </button>
        <button className="icon-btn delete" onClick={() => onDelete(task.id)} title="Delete">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 4h10M6 4V2h4v2M5 4l1 9h4l1-9"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

function Calendar({ selectedDate, onSelectDate, calendarData, year, month, onPrevMonth, onNextMonth }) {
  const today = toDateStr(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate());
  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const [hoveredDate, setHoveredDate] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const handleMouseEnter = (e, dateStr, info) => {
    if (!info) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const parentRect = e.currentTarget.closest(".cal-grid").getBoundingClientRect();
    setTooltipPos({
      x: rect.left - parentRect.left + rect.width / 2,
      y: rect.top - parentRect.top - 4,
    });
    setHoveredDate(dateStr);
  };

  return (
    <div className="calendar-card">
      <div className="cal-header">
        <button className="cal-nav" onClick={onPrevMonth}>‹</button>
        <span className="cal-month-label">{MONTHS[month - 1]} {year}</span>
        <button className="cal-nav" onClick={onNextMonth}>›</button>
      </div>
      <div className="cal-days-row">
        {DAYS.map(d => <span key={d} className="cal-day-name">{d}</span>)}
      </div>
      <div className="cal-grid" onMouseLeave={() => setHoveredDate(null)}>
        {cells.map((day, i) => {
          if (!day) return <div key={`e-${i}`} className="cal-cell empty" />;
          const dateStr = toDateStr(year, month, day);
          const info = calendarData[dateStr];
          const isSelected = selectedDate === dateStr;
          const isToday = dateStr === today;
          const hasTasks = info && info.total > 0;
          const allDone = hasTasks && info.done === info.total;

          return (
            <div
              key={dateStr}
              className={`cal-cell ${isSelected ? "selected" : ""} ${isToday ? "today" : ""} ${allDone ? "all-done" : ""}`}
              onClick={() => onSelectDate(dateStr)}
              onMouseEnter={e => handleMouseEnter(e, dateStr, info)}
            >
              <span className="cal-date-num">{day}</span>
              {/* Single dot only — purple if all done, gray if pending */}
              {hasTasks && (
                <span
                  className="cal-dot"
                  style={{ background: allDone ? "#7c3aed" : "#9ca3af" }}
                />
              )}
            </div>
          );
        })}

        {/* Tooltip */}
        {hoveredDate && calendarData[hoveredDate] && (
          <div className="cal-tooltip" style={{ left: tooltipPos.x, top: tooltipPos.y }}>
            <div className="cal-tooltip-row">
              <span className="cal-tooltip-dot" style={{ background: "#7c3aed" }} />
              <span>{calendarData[hoveredDate].total} task{calendarData[hoveredDate].total !== 1 ? "s" : ""}</span>
            </div>
            <div className="cal-tooltip-row">
              <span
                className="cal-tooltip-dot"
                style={{ background: calendarData[hoveredDate].done === calendarData[hoveredDate].total ? "#22c55e" : "#f59e0b" }}
              />
              <span>{calendarData[hoveredDate].done} done</span>
            </div>
          </div>
        )}
      </div>

      <div className="cal-legend">
        <span className="legend-item"><span className="cal-dot" style={{ background: "#7c3aed" }} /> All done</span>
        <span className="legend-item"><span className="cal-dot" style={{ background: "#9ca3af" }} /> Pending</span>
      </div>
    </div>
  );
}

export default function App() {
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(
    toDateStr(today.getFullYear(), today.getMonth() + 1, today.getDate())
  );
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth() + 1);

  const { tasks, stats, loading, error, addTask, toggleTask, removeTask, editTask } = useTasks(selectedDate);
  const { calendarData, reloadCalendar } = useCalendar(calYear, calMonth);

  const [input, setInput] = useState("");
  const [priority, setPriority] = useState("medium");
  const [filter, setFilter] = useState("all");
  const [adding, setAdding] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setAdding(true);
    await addTask(input.trim(), priority, "", selectedDate);
    setInput("");
    setPriority("medium");
    setAdding(false);
    reloadCalendar();
  };

  const handleToggle = async (id, completed) => {
    await toggleTask(id, completed);
    reloadCalendar();
  };

  const handleDelete = async (id) => {
    await removeTask(id);
    reloadCalendar();
  };

  const handlePrevMonth = () => {
    if (calMonth === 1) { setCalMonth(12); setCalYear(y => y - 1); }
    else setCalMonth(m => m - 1);
  };

  const handleNextMonth = () => {
    if (calMonth === 12) { setCalMonth(1); setCalYear(y => y + 1); }
    else setCalMonth(m => m + 1);
  };

  const filtered = tasks.filter(t => {
    if (filter === "active") return !t.completed;
    if (filter === "done") return t.completed;
    return true;
  });

  const displayDate = new Date(selectedDate + "T00:00:00");
  const formattedDate = displayDate.toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="header-badge">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="white" strokeWidth="1.5">
              <rect x="2" y="3" width="12" height="2" rx="1"/>
              <rect x="2" y="7" width="8" height="2" rx="1"/>
              <rect x="2" y="11" width="10" height="2" rx="1"/>
            </svg>
            Task Manager
          </div>
          <h1 className="header-title">Get Things Done</h1>
          <p className="header-sub">Organize, prioritize, and conquer your day</p>
        </div>
      </header>

      <main className="main">
        <div className="page-layout">

          {/* LEFT — Tasks panel (center/main) */}
          <section className="center-panel">
            <div className="selected-date-label">
              📅 {formattedDate}
            </div>

            <form className="add-form" onSubmit={handleAdd}>
              <div className="add-row">
                <input
                  className="add-input"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder="What needs to be done?"
                  disabled={adding}
                />
                <select className="priority-select" value={priority} onChange={e => setPriority(e.target.value)}>
                  <option value="high">🔴 High</option>
                  <option value="medium">🟡 Medium</option>
                  <option value="low">🟢 Low</option>
                </select>
                <button className="add-btn" type="submit" disabled={adding || !input.trim()}>
                  {adding ? "…" : "+"}
                </button>
              </div>
            </form>

            {error && (
              <div className="error-banner">
                Backend not reachable. Make sure Python server is running on port 8000.
              </div>
            )}

            <div className="stats-row">
              <StatCard
                icon={<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#7c3aed" strokeWidth="2"><circle cx="12" cy="12" r="9"/></svg>}
                value={stats.total} label="TOTAL"
              />
              <StatCard
                icon={<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#22c55e" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                value={stats.done} label="DONE"
              />
              <StatCard
                icon={<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#f97316" strokeWidth="2"><path d="M12 2C8 2 5 5 5 9c0 3 2 5 4 7l3 3 3-3c2-2 4-4 4-7 0-4-3-7-7-7z"/></svg>}
                value={stats.streak} label="STREAK"
              />
            </div>

            <div className="progress-section">
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${stats.percent}%` }} />
              </div>
              <span className="progress-label">{stats.percent}% complete</span>
            </div>

            <div className="tasks-section">
              <div className="tasks-header">
                <span className="tasks-title">Tasks</span>
                <div className="filter-tabs">
                  {[
                    { key: "all", label: `All ${stats.total}` },
                    { key: "active", label: `Active ${stats.total - stats.done}` },
                    { key: "done", label: `Done ${stats.done}` },
                  ].map(tab => (
                    <button
                      key={tab.key}
                      className={`filter-tab ${filter === tab.key ? "active" : ""}`}
                      onClick={() => setFilter(tab.key)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="task-list">
                {loading ? (
                  <div className="empty-state">Loading...</div>
                ) : filtered.length === 0 ? (
                  <div className="empty-state">
                    {filter === "done" ? "No completed tasks yet." : "No tasks for this day. Add one above!"}
                  </div>
                ) : (
                  filtered.map(task => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      onToggle={handleToggle}
                      onDelete={handleDelete}
                      onEdit={editTask}
                    />
                  ))
                )}
              </div>
            </div>
          </section>

          {/* RIGHT SIDEBAR — Calendar */}
          <aside className="sidebar">
            <Calendar
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              calendarData={calendarData}
              year={calYear}
              month={calMonth}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
            />
          </aside>

        </div>
      </main>
    </div>
  );
}