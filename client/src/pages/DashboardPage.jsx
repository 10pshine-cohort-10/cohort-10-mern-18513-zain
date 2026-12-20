import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, LayoutGrid, List, Plus } from 'lucide-react';
import { deleteNoteRequest, fetchNotes } from '../api/notesApi.js';
import ConfirmModal from '../components/ConfirmModal.jsx';
import NoteCard from '../components/NoteCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function loadNotes() {
      setError('');
      try {
        const data = await fetchNotes();
        setNotes(data);
      } catch (err) {
        setError(err.response?.data?.error || 'Could not load your notes.');
      } finally {
        setLoading(false);
      }
    }

    loadNotes();
  }, []);

  async function handleConfirmDelete() {
    if (!noteToDelete) {
      return;
    }

    setError('');
    setDeleting(true);
    try {
      await deleteNoteRequest(noteToDelete.id);
      setNotes((prev) => prev.filter((note) => note.id !== noteToDelete.id));
      setNoteToDelete(null);
      showToast('Note deleted');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not delete note.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="dashboard-page">
      <div className="dashboard-header">
        <div className="dashboard-heading">
          <div className="dashboard-title-row">
            <h1>{user?.name ? `${user.name}'s notes` : 'Your notes'}</h1>
            {!loading && (
              <span className="badge">
                {notes.length} {notes.length === 1 ? 'note' : 'notes'}
              </span>
            )}
          </div>
          <p className="muted-text">Everything you write stays private to you.</p>
        </div>

        <div className="dashboard-controls">
          <div className="view-toggle" role="group" aria-label="Layout view">
            <button
              type="button"
              className={`view-toggle-btn${viewMode === 'grid' ? ' active' : ''}`}
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              title="Grid view"
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              className={`view-toggle-btn${viewMode === 'list' ? ' active' : ''}`}
              onClick={() => setViewMode('list')}
              aria-label="List view"
              title="List view"
            >
              <List size={15} />
            </button>
          </div>

          <Link to="/notes/new" className="btn btn-primary">
            <Plus size={16} />
            New note
          </Link>
        </div>
      </div>

      {error && (
        <div className="error-box" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="notes-grid" aria-label="Loading notes">
          {[1, 2, 3].map((item) => (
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
            <FileText size={22} />
          </span>
          <h2>No notes yet</h2>
          <p className="muted-text">Tap New note to start writing.</p>
          <Link to="/notes/new" className="btn btn-primary">
            <Plus size={16} />
            New note
          </Link>
        </section>
      ) : (
        <div className={viewMode === 'list' ? 'notes-list' : 'notes-grid'}>
          {notes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onDelete={setNoteToDelete}
              viewMode={viewMode}
            />
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(noteToDelete)}
        title="Delete note?"
        message={
          noteToDelete
            ? `"${noteToDelete.title}" will be permanently removed.`
            : ''
        }
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setNoteToDelete(null)}
      />
    </section>
  );
}

export default DashboardPage;
