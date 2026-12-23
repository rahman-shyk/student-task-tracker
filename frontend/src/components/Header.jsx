import { CheckIcon, ClockIcon, ListIcon } from './Icons.jsx';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

// Dashboard overview: welcome heading + statistics cards
export default function Header({ total, pending, done, loading }) {
  const progress = total ? Math.round((done / total) * 100) : 0;
  const show = (n) => (loading ? '–' : n);
  return (
    <section id="overview" className="overview">
      <div className="overview-intro">
        <p className="eyebrow">Dashboard</p>
        <h1>{greeting()}. Here&rsquo;s your coursework at a glance.</h1>
        <p className="lead">Plan your coursework, track deadlines and finish on time.</p>
      </div>

      <div className="stats">
        <article className="stat-card">
          <div className="stat-head"><span className="stat-icon"><ListIcon /></span>Total tasks</div>
          <div className="stat-value">{show(total)}</div>
          <div className="stat-foot">All tasks in your list</div>
        </article>
        <article className="stat-card stat-card-primary" data-testid="pending-count">
          <div className="stat-head"><span className="stat-icon"><ClockIcon /></span>Pending</div>
          <div className="stat-value">{show(pending)}</div>
          <div className="stat-foot">{pending === 1 ? 'Task still to finish' : 'Tasks still to finish'}</div>
        </article>
        <article className="stat-card">
          <div className="stat-head"><span className="stat-icon"><CheckIcon /></span>Completed</div>
          <div className="stat-value">{show(done)}</div>
          <div className="progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Completion">
            <span style={{ width: `${progress}%` }} />
          </div>
          <div className="stat-foot">{progress}% complete</div>
        </article>
      </div>
    </section>
  );
}
