import { useCallback, useEffect, useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import TaskForm from './components/TaskForm.jsx';
import FilterBar from './components/FilterBar.jsx';
import TaskList from './components/TaskList.jsx';
import { getTasks, createTask, updateTask, setTaskStatus, deleteTask } from './api/tasks.js';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null); // { type: 'success' | 'error', text }
  const [editingTask, setEditingTask] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setTasks(await getTasks());
    } catch (err) {
      setError(`Could not load tasks: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch tasks from the API when the page first loads
  useEffect(() => { loadTasks(); }, [loadTasks]);

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(t);
  }, [notice]);

  const counts = useMemo(() => {
    const pending = tasks.filter((t) => t.status === 'Pending').length;
    return { All: tasks.length, Pending: pending, Done: tasks.length - pending };
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) =>
      (statusFilter === 'All' || t.status === statusFilter) &&
      (!q || t.title.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q)));
  }, [tasks, search, statusFilter]);

  const handleSubmit = async (values) => {
    if (editingTask) {
      const updated = await updateTask(editingTask.id, values);
      setTasks((ts) => ts.map((t) => (t.id === updated.id ? updated : t)));
      setEditingTask(null);
      setNotice({ type: 'success', text: 'Task updated' });
    } else {
      const { status, ...newTask } = values; // new tasks always start as Pending
      void status;
      const created = await createTask(newTask);
      setTasks((ts) => [created, ...ts]);
      setNotice({ type: 'success', text: 'Task added' });
    }
  };

  const handleToggle = async (task) => {
    setBusyId(task.id);
    try {
      const updated = await setTaskStatus(task.id, task.status === 'Done' ? 'Pending' : 'Done');
      setTasks((ts) => ts.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    setBusyId(task.id);
    try {
      await deleteTask(task.id);
      setTasks((ts) => ts.filter((t) => t.id !== task.id));
      if (editingTask?.id === task.id) setEditingTask(null);
      setNotice({ type: 'success', text: 'Task deleted' });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <Header total={counts.All} pending={counts.Pending} done={counts.Done} />
      <main className="container">
        {notice && <div className={`toast toast-${notice.type}`} role="status">{notice.text}</div>}
        <div className="layout">
          <aside>
            <TaskForm editingTask={editingTask} onSubmit={handleSubmit} onCancel={() => setEditingTask(null)} />
          </aside>
          <section>
            <FilterBar search={search} onSearch={setSearch} status={statusFilter} onStatus={setStatusFilter} counts={counts} />
            <TaskList
              tasks={visibleTasks}
              loading={loading}
              error={error}
              onRetry={loadTasks}
              busyId={busyId}
              hasAnyTasks={tasks.length > 0}
              onToggle={handleToggle}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </section>
        </div>
      </main>
      <footer className="footer">Web Technologies Lab — Final Term · Abdul Rahman (2622-4CS-022)</footer>
    </>
  );
}
