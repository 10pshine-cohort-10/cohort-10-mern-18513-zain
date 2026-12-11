import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <section className="card">
      <h1>404 — Page Not Found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary">
        Go Home
      </Link>
    </section>
  );
}

export default NotFoundPage;
