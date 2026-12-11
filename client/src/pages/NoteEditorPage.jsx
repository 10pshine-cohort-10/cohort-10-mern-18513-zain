import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  createNoteRequest,
  fetchNoteById,
  updateNoteRequest,
} from '../api/notesApi.js';
import RichTextEditor from '../components/RichTextEditor.jsx';

function NoteEditorPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditing) {
      return;
    }

    async function loadNote() {
      setError('');
      try {
        const note = await fetchNoteById(id);
        setTitle(note.title || '');
        setContent(note.content || '');
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load note.');
      } finally {
        setLoading(false);
      }
    }

    loadNote();
  }, [id, isEditing]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Title is required.');
      return;
    }

    setSaving(true);
    try {
      const payload = { title: title.trim(), content };
      if (isEditing) {
        await updateNoteRequest(id, payload);
      } else {
        await createNoteRequest(payload);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save note.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <section className="card">
        <p>Loading note...</p>
      </section>
    );
  }

  return (
    <section className="card">
      <h1>{isEditing ? 'Edit Note' : 'New Note'}</h1>

      {error && (
        <div className="error-box" role="alert">
          {error}
        </div>
      )}

      <form className="form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="note-title">Title</label>
          <input
            id="note-title"
            type="text"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter note title"
            maxLength={255}
            required
          />
        </div>

        <div className="form-group">
          <label>Content</label>
          <RichTextEditor value={content} onChange={setContent} />
        </div>

        <div className="actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/dashboard')}
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

export default NoteEditorPage;
