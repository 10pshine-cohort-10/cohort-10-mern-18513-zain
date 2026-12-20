import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import {
  createNoteRequest,
  fetchNoteById,
  updateNoteRequest,
} from '../api/notesApi.js';
import RichTextEditor from '../components/RichTextEditor.jsx';
import { useToast } from '../context/ToastContext.jsx';

function getPlainText(html) {
  return (html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function NoteEditorPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [initialTitle, setInitialTitle] = useState('');
  const [initialContent, setInitialContent] = useState('');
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
        const loadedTitle = note.title || '';
        const loadedContent = note.content || '';
        setTitle(loadedTitle);
        setContent(loadedContent);
        setInitialTitle(loadedTitle);
        setInitialContent(loadedContent);
      } catch (err) {
        setError(err.response?.data?.error || 'Could not open this note.');
      } finally {
        setLoading(false);
      }
    }

    loadNote();
  }, [id, isEditing]);

  const saveNote = useCallback(async () => {
    if (saving) {
      return;
    }

    setError('');
    if (!title.trim()) {
      setError('Please add a title before saving.');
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
      showToast('Note saved');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save note.');
    } finally {
      setSaving(false);
    }
  }, [content, id, isEditing, navigate, saving, showToast, title]);

  useEffect(() => {
    function handleKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        saveNote();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [saveNote]);

  function handleSubmit(event) {
    event.preventDefault();
    saveNote();
  }

  const hasChanges = title !== initialTitle || content !== initialContent;
  const plainText = getPlainText(content);
  const wordCount = plainText ? plainText.split(' ').length : 0;
  const charCount = plainText.length;

  if (loading) {
    return (
      <section className="editor-shell">
        <div className="card skeleton-card">
          <div className="skeleton-line skeleton-title" />
          <div className="skeleton-line" />
          <div className="skeleton-line skeleton-short" />
        </div>
      </section>
    );
  }

  return (
    <section className="editor-shell">
      <form className="editor-form" onSubmit={handleSubmit}>
        <div className="editor-topbar">
          <div className="editor-topbar-left">
            <Link to="/dashboard" className="back-link">
              <ArrowLeft size={16} />
              Notes
            </Link>
            {hasChanges && (
              <span className="unsaved-badge">
                <span className="unsaved-dot" aria-hidden="true" />
                Unsaved
              </span>
            )}
          </div>

          <div className="editor-topbar-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/dashboard')}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  Saving...
                </>
              ) : (
                <>
                  <Check size={15} />
                  Save
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="error-box" role="alert">
            {error}
          </div>
        )}

        <div className="card editor-surface">
          <label htmlFor="note-title" className="sr-only">
            Title
          </label>
          <input
            id="note-title"
            type="text"
            className="editor-title-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Untitled note"
            maxLength={255}
            required
          />

          <RichTextEditor value={content} onChange={setContent} />

          <div className="editor-meta-bar">
            <span>
              {wordCount} {wordCount === 1 ? 'word' : 'words'} · {charCount}{' '}
              {charCount === 1 ? 'char' : 'chars'}
            </span>
            <span className="editor-shortcut-hint">Ctrl+S to save</span>
          </div>
        </div>
      </form>
    </section>
  );
}

export default NoteEditorPage;
