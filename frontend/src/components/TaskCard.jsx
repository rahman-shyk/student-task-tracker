import { AlertIcon, CalendarIcon, CheckIcon, EditIcon, TrashIcon, UndoIcon } from './Icons.jsx';

function formatDate(iso) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

function daysUntil(iso) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(`${iso}T00:00:00`) - today) / 86400000);
}

function dueLabel(task) {
  const d = daysUntil(task.dueDate);
  if (task.status === 'Done') return formatDate(task.dueDate);
  if (d < 0) return `${formatDate(task.dueDate)} · ${-d} day${d === -1 ? '' : 's'} overdue`;
  if (d === 0) return `${formatDate(task.dueDate)} · Due today`;
  if (d === 1) return `${formatDate(task.dueDate)} · Due tomorrow`;
  return `${formatDate(task.dueDate)} · in ${d} days`;
}

export default function TaskCard({ task, onToggle, onEdit, onDelete, busy, editing }) {
  const done = task.status === 'Done';
  const overdue = !done && daysUntil(task.dueDate) < 0;
  const level = task.priority.toLowerCase();

  return (
    <article className={`task ${done ? 'is-done' : ''} ${overdue ? 'is-overdue' : ''} ${editing ? 'is-editing' : ''}`}>
      <div className="task-top">
        <span className={`priority priority-${level}`} title={`${task.priority} priority`}>
          <span className="priority-bars" aria-hidden="true"><i /><i /><i /></span>
          {task.priority}
        </span>
        <span className={`status ${done ? 'status-done' : 'status-pending'}`}>
          {done ? <CheckIcon width={13} height={13} /> : <span className="status-dot" />}
          {done ? 'Completed' : 'Pending'}
        </span>
      </div>

      <h3 className="task-title">{task.title}</h3>
      {task.description ? <p className="task-desc">{task.description}</p> : <p className="task-desc task-desc-empty">No description</p>}

      <p className={`task-due ${overdue ? 'is-overdue' : ''}`}>
        {overdue ? <AlertIcon width={15} height={15} /> : <CalendarIcon width={15} height={15} />}
        <span>{dueLabel(task)}</span>
      </p>

      <div className="task-actions">
        <button className={`btn btn-sm ${done ? 'btn-ghost' : 'btn-primary'}`} onClick={() => onToggle(task)} disabled={busy}>
          {done ? <UndoIcon width={15} height={15} /> : <CheckIcon width={15} height={15} />}
          {done ? 'Mark pending' : 'Mark complete'}
        </button>
        <div className="task-actions-right">
          <button className="icon-btn" onClick={() => onEdit(task)} disabled={busy} aria-label={`Edit ${task.title}`} title="Edit">
            <EditIcon width={16} height={16} />
          </button>
          <button className="icon-btn icon-btn-danger" onClick={() => onDelete(task)} disabled={busy} aria-label={`Delete ${task.title}`} title="Delete">
            <TrashIcon width={16} height={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
