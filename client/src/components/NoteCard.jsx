import DOMPurify from 'dompurify';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';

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

function NoteCard({ note, onDelete, viewMode = 'grid' }) {
  const safeHtml = DOMPurify.sanitize(note.content || '');
  const updatedLabel = formatDate(note.updated_at);

  return (
    <article className={`card note-card${viewMode === 'list' ? ' note-card-list' : ''}`}>
      <div className="note-card-body">
        <Link to={`/notes/${note.id}/edit`} className="note-title-link">
          <h2 className="note-title">{note.title}</h2>
        </Link>
        <div
          className="note-preview"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
      </div>

      <div className="note-footer">
        <span className="note-date">{updatedLabel}</span>
        <div className="note-actions">
          <Link
            to={`/notes/${note.id}/edit`}
            className="note-icon-btn"
            title="Edit note"
            aria-label={`Edit ${note.title}`}
          >
            <Pencil size={15} />
          </Link>
          <button
            type="button"
            className="note-icon-btn danger"
            onClick={() => onDelete(note)}
            title="Delete note"
            aria-label={`Delete ${note.title}`}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}

NoteCard.propTypes = {
  note: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    content: PropTypes.string,
    updated_at: PropTypes.string,
  }).isRequired,
  onDelete: PropTypes.func.isRequired,
  viewMode: PropTypes.oneOf(['grid', 'list']),
};

export default NoteCard;
