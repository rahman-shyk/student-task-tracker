export default function Header({ total, pending, done }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div>
          <h1>Student Task Tracker</h1>
          <p className="subtitle">Plan your coursework, track deadlines, finish on time.</p>
        </div>
        <div className="stats">
          <div className="stat stat-pending" data-testid="pending-count">
            <span className="stat-value">{pending}</span>
            <span className="stat-label">Pending</span>
          </div>
          <div className="stat stat-done">
            <span className="stat-value">{done}</span>
            <span className="stat-label">Done</span>
          </div>
          <div className="stat">
            <span className="stat-value">{total}</span>
            <span className="stat-label">Total</span>
          </div>
        </div>
      </div>
    </header>
  );
}
