import { Link } from 'react-router-dom';

function HomePage() {
  return (
    <section className="card">
      <h1>Welcome to Notes</h1>
      <p>Create, edit, and organize your personal notes securely.</p>
      <div className="actions">
        <Link to="/login" className="btn btn-primary">
          Log In
        </Link>
        <Link to="/signup" className="btn btn-secondary">
          Create Account
        </Link>
      </div>
    </section>
  );
}

export default HomePage;
