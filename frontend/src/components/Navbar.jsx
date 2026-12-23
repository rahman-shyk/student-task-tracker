import { LogoMark, MoonIcon, SunIcon } from './Icons.jsx';

export default function Navbar({ theme, onToggleTheme }) {
  const isDark = theme === 'dark';
  return (
    <header className="navbar">
      <div className="navbar-inner container">
        <a href="#top" className="brand" aria-label="Student Task Tracker home">
          <LogoMark className="brand-mark" />
          <span className="brand-name">Student Task Tracker</span>
        </a>
        <nav className="nav-links" aria-label="Sections">
          <a href="#overview">Overview</a>
          <a href="#tasks">Tasks</a>
        </nav>
        <button
          type="button"
          className="theme-toggle"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          title={isDark ? 'Light mode' : 'Dark mode'}
        >
          <span className={`theme-toggle-track ${isDark ? 'is-dark' : ''}`}>
            <span className="theme-toggle-thumb">{isDark ? <MoonIcon width={14} height={14} /> : <SunIcon width={14} height={14} />}</span>
          </span>
          <span className="theme-toggle-label">{isDark ? 'Dark' : 'Light'}</span>
        </button>
      </div>
    </header>
  );
}
