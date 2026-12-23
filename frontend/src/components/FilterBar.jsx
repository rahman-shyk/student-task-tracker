import { SearchIcon } from './Icons.jsx';

// Filter values match the API status values; "Done" is shown as "Completed"
const FILTERS = [
  { value: 'All', label: 'All' },
  { value: 'Pending', label: 'Pending' },
  { value: 'Done', label: 'Completed' },
];

export default function FilterBar({ search, onSearch, status, onStatus, counts }) {
  return (
    <div className="filter-bar">
      <label className="search">
        <SearchIcon width={17} height={17} />
        <input
          type="search"
          placeholder="Search tasks by title or description"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          aria-label="Search tasks"
        />
      </label>
      <div className="segmented" role="group" aria-label="Filter by status">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            className={status === f.value ? 'active' : ''}
            aria-pressed={status === f.value}
            onClick={() => onStatus(f.value)}
          >
            {f.label} <span className="count">{counts[f.value]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
