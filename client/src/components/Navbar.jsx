import { Link, useLocation, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { Feather, LogOut, Moon, Sun, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

function Navbar({ title = 'Notio' }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleLogout() {
    try {
      await logout();
      navigate('/login');
    } catch {
      navigate('/login');
    }
  }

  return (
    <header className="floating-nav">
      <Link to={user ? '/dashboard' : '/'} className="logo-section">
        <span className="nav-logo" aria-hidden="true">
          <Feather size={16} strokeWidth={2.2} />
        </span>
        <span className="nav-title">{title}</span>
      </Link>

      <nav className="nav-actions" aria-label="Main navigation">
        {user ? (
          <>
            <Link
              to="/dashboard"
              className={`nav-link${location.pathname === '/dashboard' ? ' active' : ''}`}
            >
              Notes
            </Link>
            <Link
              to="/trash"
              className={`nav-link${location.pathname === '/trash' ? ' active' : ''}`}
            >
              Trash
            </Link>
            <Link
              to="/profile"
              className={`icon-btn${location.pathname === '/profile' ? ' active' : ''}`}
              title="Profile"
              aria-label="Profile"
            >
              <User size={18} />
            </Link>
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={handleLogout}
              title="Log out"
              aria-label="Log out"
            >
              <LogOut size={18} />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link
              to="/login"
              className={`nav-link${location.pathname === '/login' ? ' active' : ''}`}
            >
              Sign in
            </Link>
            <Link to="/signup" className="btn btn-primary nav-pill-btn">
              Get started
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}

Navbar.propTypes = {
  title: PropTypes.string,
};

export default Navbar;
