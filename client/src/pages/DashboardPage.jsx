import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteNoteRequest, fetchNotes } from '../api/notesApi.js';
import NoteCard from '../components/NoteCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function DashboardPage() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadNotes() {
      setError('');
      try {
        const data = await fetchNotes();
        setNotes(data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load notes.');
      } finally {
        setLoading(false);
      }
    }

    loadNotes();
  }, []);

  async function handleDelete(noteId) {
    const confirmed = window.confirm('Delete this note?');
    if (!confirmed) {
      return;
    }

    setError('');
    try {
      await deleteNoteRequest(noteId);
      setNotes((prev) => prev.filter((note) => note.id !== noteId));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete note.');
    }
  }

  return (
    <section>
      <div className="dashboard-header">
        <div>
          <h1>{user?.name ? `${user.name}'s Notes` : 'My Notes'}</h1>
          <p className="muted-text">
            {notes.length} {notes.length === 1 ? 'note' : 'notes'} saved
          </p>
        </div>
        <Link to="/notes/new" className="btn btn-primary">
          + New Note
        </Link>
      </div>

      {error && (
        <div className="error-box" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <section className="card">
          <p>Loading notes...</p>
        </section>
      ) : notes.length === 0 ? (
        <section className="card">
          <p className="muted-text">
            You don&apos;t have any notes yet. Click &quot;+ New Note&quot; to create one.
          </p>
        </section>
      ) : (
        <div className="notes-grid">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </section>
  );
}

export default DashboardPage;
