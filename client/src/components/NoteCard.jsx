import DOMPurify from 'dompurify';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

function NoteCard({ note, onDelete }) {
  const safeHtml = DOMPurify.sanitize(note.content || '');
  const updatedLabel = note.updated_at
    ? new Date(note.updated_at).toLocaleString()
    : '';

  return (
    <article className="card note-card">
      <h2 className="note-title">{note.title}</h2>
      <div
        className="note-preview"
        dangerouslySetInnerHTML={{ __html: safeHtml }}
      />
      <div className="note-footer">
        <span className="muted-text">{updatedLabel}</span>
        <div className="note-actions">
          <Link to={`/notes/${note.id}/edit`} className="btn btn-secondary">
            Edit
          </Link>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onDelete(note.id)}
          >
            Delete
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
};

export default NoteCard;
