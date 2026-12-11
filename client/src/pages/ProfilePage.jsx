import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString()
    : 'N/A';

  async function handleLogout() {
    try {
      await logout();
      navigate('/login');
    } catch {
      navigate('/login');
    }
  }

  return (
    <section className="card form-card">
      <h1>User Profile</h1>
      <p className="muted-text">Your account details.</p>

      <dl className="profile-list">
        <div className="profile-row">
          <dt>Name</dt>
          <dd>{user?.name}</dd>
        </div>
        <div className="profile-row">
          <dt>Email</dt>
          <dd>{user?.email}</dd>
        </div>
        <div className="profile-row">
          <dt>Member Since</dt>
          <dd>{joinedDate}</dd>
        </div>
      </dl>

      <div className="actions">
        <button type="button" className="btn btn-danger" onClick={handleLogout}>
          Log Out
        </button>
      </div>
    </section>
  );
}

export default ProfilePage;
