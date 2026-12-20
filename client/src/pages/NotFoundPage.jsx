import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

function NotFoundPage() {
  return (
    <div className="not-found-shell">
      <section className="card not-found-card">
        <span className="badge">404</span>
        <h1>Page not found</h1>
        <p className="muted-text">We couldn&apos;t find the page you were looking for.</p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={15} />
          Go home
        </Link>
      </section>
    </div>
  );
}

export default NotFoundPage;
