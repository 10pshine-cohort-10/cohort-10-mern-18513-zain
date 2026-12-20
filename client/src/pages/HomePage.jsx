import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const SAMPLE_NOTES = [
  {
    id: 'daily',
    tab: 'Daily plan',
    title: 'Tuesday checklist',
    lines: [
      'Finish reading chapter 4',
      'Pick up coffee beans on the way home',
      'Call Mom before dinner',
    ],
    updated: 'Just now',
    words: '18 words',
  },
  {
    id: 'ideas',
    tab: 'Ideas',
    title: 'Weekend trip',
    lines: [
      'Leave early Saturday morning',
      'Pack light jacket and camera',
      'Try the bakery near the lake',
    ],
    updated: '2 hours ago',
    words: '21 words',
  },
  {
    id: 'reading',
    tab: 'Reading list',
    title: 'Books to read next',
    lines: [
      'The Creative Act — Rick Rubin',
      'Four Thousand Weeks — Oliver Burkeman',
      'Atomic Habits — James Clear',
    ],
    updated: 'Yesterday',
    words: '19 words',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Write freely',
    desc: 'Open a clean page and put your thoughts down without distractions.',
  },
  {
    num: '02',
    title: 'Keep it tidy',
    desc: 'Use simple headings and lists so every note stays easy to scan.',
  },
  {
    num: '03',
    title: 'Always private',
    desc: 'Your notes belong only to your account, ready whenever you return.',
  },
];

function HomePage() {
  const { user } = useAuth();
  const [activeId, setActiveId] = useState(SAMPLE_NOTES[0].id);

  const activeNote =
    SAMPLE_NOTES.find((note) => note.id === activeId) || SAMPLE_NOTES[0];

  return (
    <div className="landing-main">
      <section className="hero-section">
        <span className="hero-badge">
          <span className="hero-badge-dot" aria-hidden="true" />
          Private notes
        </span>

        <h1 className="hero-title">Notes, kept simple.</h1>
        <p className="hero-subtitle">
          A quiet place to write, organize, and keep your thoughts.
        </p>

        <div className="hero-actions">
          {user ? (
            <Link to="/dashboard" className="btn btn-primary hero-btn">
              Open my notes
              <ArrowRight size={16} />
            </Link>
          ) : (
            <>
              <Link to="/signup" className="btn btn-primary hero-btn">
                Start writing
                <ArrowRight size={16} />
              </Link>
              <Link to="/login" className="btn btn-secondary hero-btn">
                Sign in
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="showcase-section" aria-label="Note preview">
        <div className="showcase-window">
          <div className="showcase-chrome">
            <div className="showcase-dots" aria-hidden="true">
              <span className="dot dot-red" />
              <span className="dot dot-yellow" />
              <span className="dot dot-green" />
            </div>
            <span className="showcase-address">notio</span>
            <span className="showcase-status">
              <span className="status-dot" aria-hidden="true" />
              Saved
            </span>
          </div>

          <div className="showcase-toolbar">
            <div className="showcase-tabs" role="tablist" aria-label="Sample notes">
              {SAMPLE_NOTES.map((note) => (
                <button
                  key={note.id}
                  type="button"
                  role="tab"
                  aria-selected={note.id === activeNote.id}
                  className={`showcase-tab${note.id === activeNote.id ? ' active' : ''}`}
                  onClick={() => setActiveId(note.id)}
                >
                  {note.tab}
                </button>
              ))}
            </div>
            <span className="showcase-meta">{activeNote.words}</span>
          </div>

          <div className="showcase-grid">
            <div className="showcase-pane">
              <span className="showcase-pane-label">Note</span>
              <h2 className="showcase-note-title">{activeNote.title}</h2>
              <ul className="showcase-bullets">
                {activeNote.lines.map((line) => (
                  <li key={line}>
                    <Check size={14} className="showcase-check" aria-hidden="true" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="showcase-pane">
              <span className="showcase-pane-label">Details</span>
              <ul className="showcase-details">
                <li>
                  <span className="detail-label">Updated</span>
                  <span className="detail-value">{activeNote.updated}</span>
                </li>
                <li>
                  <span className="detail-label">Visibility</span>
                  <span className="detail-value">Only you</span>
                </li>
                <li>
                  <span className="detail-label">Formatting</span>
                  <span className="detail-value">Bold, lists, headings</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-section">
        <div className="section-header">
          <span className="section-eyebrow">How it works</span>
          <h2 className="section-title">Everything you need, nothing in the way.</h2>
        </div>

        <div className="workflow-grid">
          {STEPS.map((step) => (
            <div key={step.num} className="workflow-card">
              <span className="workflow-step">{step.num}</span>
              <h3 className="workflow-title">{step.title}</h3>
              <p className="workflow-desc">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="landing-footer">
        <span className="footer-brand">Notio</span>
        <span className="footer-note">Simple, private notes.</span>
      </footer>
    </div>
  );
}

export default HomePage;
