const FILTERS = ['All', 'Pending', 'Done'];

export default function FilterBar({ search, onSearch, status, onStatus, counts }) {
  return (
    <div className="filter-bar">
      <input
        type="search"
        className="search"
        placeholder="Search tasks by title or description…"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        aria-label="Search tasks"
      />
      <div className="segmented" role="group" aria-label="Filter by status">
        {FILTERS.map((f) => (
          <button key={f} type="button" className={status === f ? 'active' : ''} onClick={() => onStatus(f)}>
            {f} <span className="count">{counts[f]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
