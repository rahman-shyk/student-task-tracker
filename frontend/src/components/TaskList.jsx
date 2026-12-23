import TaskCard from './TaskCard.jsx';

export default function TaskList({ tasks, loading, error, onRetry, busyId, hasAnyTasks, ...handlers }) {
  if (loading) return <div className="card state">Loading…</div>;
  if (error) {
    return (
      <div className="card state alert-error">
        <p>{error}</p>
        <button className="btn btn-primary" onClick={onRetry}>Try again</button>
      </div>
    );
  }
  if (!tasks.length) {
    return (
      <div className="card state">
        {hasAnyTasks ? 'No tasks match your search or filter.' : 'No tasks yet. Add your first task using the form.'}
      </div>
    );
  }
  return (
    <div className="task-grid">
      {tasks.map((t) => <TaskCard key={t.id} task={t} busy={busyId === t.id} {...handlers} />)}
    </div>
  );
}
