import { useCallback, useEffect, useMemo, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Header from './components/Header.jsx';
import TaskForm from './components/TaskForm.jsx';
import FilterBar from './components/FilterBar.jsx';
import TaskList from './components/TaskList.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import Footer from './components/Footer.jsx';
import { getTasks, createTask, updateTask, setTaskStatus, deleteTask } from './api/tasks.js';

const THEME_KEY = 'stt-theme';

function initialTheme() {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'light' || attr === 'dark') return attr;
  return 'light';
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null); // { type: 'success' | 'error', text }
  const [editingTask, setEditingTask] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [theme, setTheme] = useState(initialTheme);

  // Apply and remember the selected theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* storage unavailable */ }
  }, [theme]);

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

  // Delete asks for confirmation in a modal first
  const handleDelete = (task) => setPendingDelete(task);

  const confirmDelete = async () => {
    const task = pendingDelete;
    if (!task) return;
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
      setPendingDelete(null);
    }
  };

  const cancelDelete = useCallback(() => setPendingDelete(null), []);

  const handleEdit = (task) => {
    setEditingTask(task);
    document.getElementById('tasks')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div id="top" className="app">
      <Navbar theme={theme} onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} />

      <main className="container main">
        <Header total={counts.All} pending={counts.Pending} done={counts.Done} loading={loading} />

        <section id="tasks" className="tasks-section">
          <div className="section-head">
            <div>
              <h2>Tasks</h2>
              <p>Add, search, filter and update your coursework.</p>
            </div>
          </div>
          <div className="layout">
            <aside className="layout-form">
              <TaskForm editingTask={editingTask} onSubmit={handleSubmit} onCancel={() => setEditingTask(null)} />
            </aside>
            <div className="layout-list">
              <FilterBar search={search} onSearch={setSearch} status={statusFilter} onStatus={setStatusFilter} counts={counts} />
              <TaskList
                tasks={visibleTasks}
                loading={loading}
                error={error}
                onRetry={loadTasks}
                busyId={busyId}
                editingId={editingTask?.id}
                hasAnyTasks={tasks.length > 0}
                onToggle={handleToggle}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {notice && <div className={`toast toast-${notice.type}`} role="status">{notice.text}</div>}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this task?"
        message={pendingDelete ? `"${pendingDelete.title}" will be permanently removed. This cannot be undone.` : ''}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
        busy={Boolean(pendingDelete) && busyId === pendingDelete?.id}
      />
    </div>
  );
}
