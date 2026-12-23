function formatDate(iso) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

function isOverdue(task) {
  if (task.status === 'Done') return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(`${task.dueDate}T00:00:00`) < today;
}

export default function TaskCard({ task, onToggle, onEdit, onDelete, busy }) {
  const done = task.status === 'Done';
  return (
    <article className={`card task ${done ? 'task-done' : ''}`}>
      <div className="task-top">
        <span className={`badge priority-${task.priority.toLowerCase()}`}>{task.priority} priority</span>
        <span className={`badge status-${done ? 'done' : 'pending'}`}>{task.status}</span>
      </div>
      <h3 className="task-title">{task.title}</h3>
      {task.description && <p className="task-desc">{task.description}</p>}
      <p className={`task-due ${isOverdue(task) ? 'overdue' : ''}`}>
        Due {formatDate(task.dueDate)}{isOverdue(task) ? ' · Overdue' : ''}
      </p>
      <div className="task-actions">
        <button className={`btn ${done ? 'btn-ghost' : 'btn-success'}`} onClick={() => onToggle(task)} disabled={busy}>
          {done ? 'Mark Pending' : 'Mark Done'}
        </button>
        <button className="btn btn-ghost" onClick={() => onEdit(task)} disabled={busy}>Edit</button>
        <button className="btn btn-danger" onClick={() => onDelete(task)} disabled={busy}>Delete</button>
      </div>
    </article>
  );
}
