import { useState, useEffect, useCallback } from "react";
import { fetchTasks, fetchStats, fetchCalendar, createTask, updateTask, deleteTask } from "../api/tasks";

export function useTasks(selectedDate) {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, done: 0, streak: 0, percent: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAll = useCallback(async () => {
    try {
      setError(null);
      const [t, s] = await Promise.all([
        fetchTasks(selectedDate),
        fetchStats(selectedDate),
      ]);
      setTasks(t);
      setStats(s);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const addTask = async (title, priority = "medium", description = "", date) => {
    await createTask({ title, priority, description, task_date: date });
    await loadAll();
  };

  const toggleTask = async (id, completed) => {
    await updateTask(id, { completed });
    await loadAll();
  };

  const removeTask = async (id) => {
    await deleteTask(id);
    await loadAll();
  };

  const editTask = async (id, data) => {
    await updateTask(id, data);
    await loadAll();
  };

  return { tasks, stats, loading, error, addTask, toggleTask, removeTask, editTask, reload: loadAll };
}

export function useCalendar(year, month) {
  const [calendarData, setCalendarData] = useState({});
  const [calLoading, setCalLoading] = useState(true);

  const loadCalendar = useCallback(async () => {
    try {
      setCalLoading(true);
      const data = await fetchCalendar(year, month);
      setCalendarData(data);
    } catch (e) {
      console.error(e);
    } finally {
      setCalLoading(false);
    }
  }, [year, month]);

  useEffect(() => { loadCalendar(); }, [loadCalendar]);

  return { calendarData, calLoading, reloadCalendar: loadCalendar };
}