import PropTypes from 'prop-types';
import Navbar from './Navbar.jsx';

function Layout({ children }) {
  return (
    <div className="app-container">
      <Navbar />
      <main className="app-main">{children}</main>
    </div>
  );
}

Layout.propTypes = {
  children: PropTypes.node.isRequired,
};

export default Layout;
