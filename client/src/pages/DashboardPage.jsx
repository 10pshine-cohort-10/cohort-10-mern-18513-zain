import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Download,
  FileText,
  LayoutGrid,
  List,
  Plus,
  Search,
  Upload,
  X,
} from 'lucide-react';
import {
  createNoteRequest,
  deleteNoteRequest,
  fetchNotes,
} from '../api/notesApi.js';
import ConfirmModal from '../components/ConfirmModal.jsx';
import NoteCard from '../components/NoteCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { downloadNotesFile, parseImportedNotes } from '../utils/noteTransfer.js';

function stripHtml(html) {
  return (html || '').replace(/<[^>]+>/g, ' ').toLowerCase();
}

function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef(null);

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

  const visibleNotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = query
      ? notes.filter(
          (note) =>
            (note.title || '').toLowerCase().includes(query) ||
            stripHtml(note.content).includes(query),
        )
      : notes;

    return [...filtered].sort((a, b) => {
      if (sortBy === 'title') {
        return (a.title || '').localeCompare(b.title || '');
      }
      const timeA = new Date(a.updated_at || a.created_at || 0).getTime();
      const timeB = new Date(b.updated_at || b.created_at || 0).getTime();
      return sortBy === 'oldest' ? timeA - timeB : timeB - timeA;
    });
  }, [notes, searchQuery, sortBy]);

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

  function handleExport() {
    if (notes.length === 0) {
      return;
    }
    downloadNotesFile(notes);
    showToast('Notes exported');
  }

  async function handleImportFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    setError('');
    setImporting(true);
    try {
      const rawText = await file.text();
      const importedItems = parseImportedNotes(file.name, rawText);
      const createdNotes = [];

      for (const item of importedItems) {
        const created = await createNoteRequest(item);
        createdNotes.push(created);
      }

      setNotes((prev) => [...createdNotes, ...prev]);
      showToast(
        createdNotes.length === 1
          ? '1 note imported'
          : `${createdNotes.length} notes imported`,
      );
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Could not import file.');
    } finally {
      setImporting(false);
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
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.txt,.md"
            className="sr-only"
            onChange={handleImportFile}
            aria-label="Import notes file"
          />

          <div className="view-toggle" role="group" aria-label="Import and export">
            <button
              type="button"
              className="view-toggle-btn"
              onClick={() => fileInputRef.current?.click()}
              disabled={importing}
              title="Import notes"
              aria-label="Import notes"
            >
              <Upload size={15} />
            </button>
            <button
              type="button"
              className="view-toggle-btn"
              onClick={handleExport}
              disabled={notes.length === 0}
              title="Export notes"
              aria-label="Export notes"
            >
              <Download size={15} />
            </button>
          </div>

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

      {!loading && notes.length > 0 && (
        <div className="filter-bar">
          <div className="search-field">
            <Search size={15} className="search-icon" aria-hidden="true" />
            <input
              type="text"
              className="input search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes..."
              aria-label="Search notes"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <select
            className="input sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort notes"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title">Title A–Z</option>
          </select>
        </div>
      )}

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
      ) : visibleNotes.length === 0 ? (
        <section className="card empty-state">
          <span className="empty-icon" aria-hidden="true">
            <Search size={20} />
          </span>
          <h2>No matching notes</h2>
          <p className="muted-text">Try a different word or clear your search.</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setSearchQuery('')}
          >
            Clear search
          </button>
        </section>
      ) : (
        <div className={viewMode === 'list' ? 'notes-list' : 'notes-grid'}>
          {visibleNotes.map((note) => (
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
