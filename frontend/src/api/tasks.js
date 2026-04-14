const BASE_URL = "http://localhost:8000/api";

export async function fetchTasks(date = null) {
  const url = date ? `${BASE_URL}/tasks?task_date=${date}` : `${BASE_URL}/tasks`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch tasks");
  return res.json();
}

export async function fetchStats(date = null) {
  const url = date ? `${BASE_URL}/stats?task_date=${date}` : `${BASE_URL}/stats`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch stats");
  return res.json();
}

export async function fetchCalendar(year, month) {
  const res = await fetch(`${BASE_URL}/calendar?year=${year}&month=${month}`);
  if (!res.ok) throw new Error("Failed to fetch calendar");
  return res.json();
}

export async function createTask(data) {
  const res = await fetch(`${BASE_URL}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create task");
  return res.json();
}

export async function updateTask(id, data) {
  const res = await fetch(`${BASE_URL}/tasks/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update task");
  return res.json();
}

export async function deleteTask(id) {
  const res = await fetch(`${BASE_URL}/tasks/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete task");
  return res.json();
}