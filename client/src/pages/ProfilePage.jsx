import { useNavigate } from 'react-router-dom';
import { LogOut, Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

function getInitials(name) {
  if (!name) {
    return 'N';
  }
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function ProfilePage() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '—';

  async function handleLogout() {
    try {
      await logout();
      navigate('/login');
    } catch {
      navigate('/login');
    }
  }

  return (
    <div className="profile-shell">
      <section className="card profile-card">
        <div className="profile-header">
          <span className="profile-avatar" aria-hidden="true">
            {getInitials(user?.name)}
          </span>
          <div>
            <h1 className="profile-name">{user?.name}</h1>
            <p className="muted-text">{user?.email}</p>
          </div>
        </div>

        <dl className="profile-list">
          <div className="profile-row">
            <dt>Joined</dt>
            <dd className="profile-mono">{joinedDate}</dd>
          </div>
          <div className="profile-row">
            <dt>Appearance</dt>
            <dd>
              <div className="theme-segmented" role="group" aria-label="Appearance">
                <button
                  type="button"
                  className={`theme-seg-btn${theme === 'dark' ? ' active' : ''}`}
                  onClick={() => setTheme('dark')}
                >
                  <Moon size={13} />
                  Dark
                </button>
                <button
                  type="button"
                  className={`theme-seg-btn${theme === 'light' ? ' active' : ''}`}
                  onClick={() => setTheme('light')}
                >
                  <Sun size={13} />
                  Light
                </button>
              </div>
            </dd>
          </div>
        </dl>

        <div className="profile-footer">
          <button type="button" className="btn btn-danger" onClick={handleLogout}>
            <LogOut size={15} />
            Log out
          </button>
        </div>
      </section>
    </div>
  );
}

export default ProfilePage;
