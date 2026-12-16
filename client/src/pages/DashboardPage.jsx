import { useAuth } from '../context/AuthContext.jsx';

function DashboardPage() {
  const { user } = useAuth();

  return (
    <section className="card">
      <h1>Welcome, {user?.name}</h1>
      <p className="muted-text">
        Your notes dashboard and rich-text editor will be added in the next PR.
      </p>
    </section>
  );
}

export default DashboardPage;
