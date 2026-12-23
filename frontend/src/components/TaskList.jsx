import TaskCard from './TaskCard.jsx';
import { AlertIcon, ListIcon } from './Icons.jsx';

export default function TaskList({ tasks, loading, error, onRetry, busyId, editingId, hasAnyTasks, ...handlers }) {
  if (loading) {
    return (
      <div className="task-grid" aria-busy="true">
        <div className="state-loading" role="status"><span className="spinner" aria-hidden="true" />Loading…</div>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="task skeleton" aria-hidden="true">
            <span className="sk sk-sm" /><span className="sk sk-lg" /><span className="sk" /><span className="sk sk-md" />
          </div>
        ))}
      </div>
    );
  }
  if (error) {
    return (
      <div className="state state-error" role="alert">
        <AlertIcon width={26} height={26} />
        <p>{error}</p>
        <button className="btn btn-primary" onClick={onRetry}>Try again</button>
      </div>
    );
  }
  if (!tasks.length) {
    return (
      <div className="state">
        <ListIcon width={26} height={26} />
        <p>{hasAnyTasks ? 'No tasks match your search or filter.' : 'No tasks yet. Add your first task using the form.'}</p>
      </div>
    );
  }
  return (
    <div className="task-grid">
      {tasks.map((t, i) => (
        <div key={t.id} className="task-wrap" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
          <TaskCard task={t} busy={busyId === t.id} editing={editingId === t.id} {...handlers} />
        </div>
      ))}
    </div>
  );
}
