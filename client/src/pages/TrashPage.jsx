import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { ArrowLeft, RotateCcw, Trash2 } from 'lucide-react';
import {
  emptyTrashRequest,
  fetchTrashedNotes,
  permanentDeleteNoteRequest,
  restoreNoteRequest,
} from '../api/notesApi.js';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { useToast } from '../context/ToastContext.jsx';

function formatDate(dateString) {
  if (!dateString) {
    return '';
  }
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function TrashPage() {
  const { showToast } = useToast();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [noteToRemove, setNoteToRemove] = useState(null);
  const [confirmEmpty, setConfirmEmpty] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    async function loadTrash() {
      setError('');
      try {
        const data = await fetchTrashedNotes();
        setNotes(data);
      } catch (err) {
        setError(err.response?.data?.error || 'Could not load trash.');
      } finally {
        setLoading(false);
      }
    }

    loadTrash();
  }, []);

  async function handleRestore(noteId) {
    setError('');
    try {
      await restoreNoteRequest(noteId);
      setNotes((prev) => prev.filter((note) => note.id !== noteId));
      showToast('Note restored');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not restore note.');
    }
  }

  async function handlePermanentDelete() {
    if (!noteToRemove) {
      return;
    }

    setError('');
    setBusy(true);
    try {
      await permanentDeleteNoteRequest(noteToRemove.id);
      setNotes((prev) => prev.filter((note) => note.id !== noteToRemove.id));
      setNoteToRemove(null);
      showToast('Deleted forever');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not delete note.');
    } finally {
      setBusy(false);
    }
  }

  async function handleEmptyTrash() {
    setError('');
    setBusy(true);
    try {
      await emptyTrashRequest();
      setNotes([]);
      setConfirmEmpty(false);
      showToast('Trash emptied');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not empty trash.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="dashboard-page">
      <div className="dashboard-header">
        <div className="dashboard-heading">
          <div className="dashboard-title-row">
            <h1>Trash</h1>
            {!loading && (
              <span className="badge">
                {notes.length} {notes.length === 1 ? 'note' : 'notes'}
              </span>
            )}
          </div>
          <p className="muted-text">Restore deleted notes or remove them forever.</p>
        </div>

        <div className="dashboard-controls">
          {notes.length > 0 && (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setConfirmEmpty(true)}
            >
              <Trash2 size={15} />
              Empty trash
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="error-box" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="notes-grid" aria-label="Loading trash">
          {[1, 2].map((item) => (
            <div key={item} className="card skeleton-card">
              <div className="skeleton-line skeleton-title" />
              <div className="skeleton-line" />
              <div className="skeleton-line skeleton-short" />
            </div>
          ))}
        </div>
      ) : notes.length === 0 ? (
        <section className="card empty-state">
          <span className="empty-icon" aria-hidden="true">
            <Trash2 size={20} />
          </span>
          <h2>Trash is empty</h2>
          <p className="muted-text">Deleted notes will show up here.</p>
          <Link to="/dashboard" className="btn btn-secondary">
            <ArrowLeft size={15} />
            Back to notes
          </Link>
        </section>
      ) : (
        <div className="notes-grid">
          {notes.map((note) => (
            <article key={note.id} className="card note-card">
              <div className="note-card-body">
                <h2 className="note-title">{note.title}</h2>
                <div
                  className="note-preview"
                  dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(note.content || ''),
                  }}
                />
              </div>

              <div className="note-footer">
                <span className="note-date">
                  Deleted {formatDate(note.deleted_at)}
                </span>
                <div className="note-actions">
                  <button
                    type="button"
                    className="note-icon-btn"
                    onClick={() => handleRestore(note.id)}
                    title="Restore note"
                    aria-label={`Restore ${note.title}`}
                  >
                    <RotateCcw size={15} />
                  </button>
                  <button
                    type="button"
                    className="note-icon-btn danger"
                    onClick={() => setNoteToRemove(note)}
                    title="Delete forever"
                    aria-label={`Delete ${note.title} forever`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(noteToRemove)}
        title="Delete forever?"
        message={
          noteToRemove
            ? `"${noteToRemove.title}" cannot be recovered after this.`
            : ''
        }
        confirmLabel="Delete forever"
        busy={busy}
        onConfirm={handlePermanentDelete}
        onCancel={() => setNoteToRemove(null)}
      />

      <ConfirmModal
        open={confirmEmpty}
        title="Empty trash?"
        message="All notes in Trash will be permanently removed."
        confirmLabel="Empty trash"
        busy={busy}
        onConfirm={handleEmptyTrash}
        onCancel={() => setConfirmEmpty(false)}
      />
    </section>
  );
}

export default TrashPage;
