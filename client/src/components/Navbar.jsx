import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';

function Navbar({ title = 'Notes' }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          {title}
        </Link>
        <nav className="navbar-links">
          <Link to="/">Dashboard</Link>
          <Link to="/login">Log In</Link>
          <Link to="/signup" className="btn btn-primary">
            Sign Up
          </Link>
        </nav>
      </div>
    </header>
  );
}

Navbar.propTypes = {
  title: PropTypes.string,
};

export default Navbar;
