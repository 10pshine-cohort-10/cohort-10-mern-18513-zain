import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { createNoteRequest } from '../api/notesApi.js';
import NoteEditorPage from '../pages/NoteEditorPage.jsx';

jest.mock('../api/notesApi.js', () => ({
  fetchNoteById: jest.fn(),
  createNoteRequest: jest.fn(),
  updateNoteRequest: jest.fn(),
}));

jest.mock('../components/RichTextEditor.jsx', () => {
  return function MockRichTextEditor({ value, onChange }) {
    return (
      <textarea
        aria-label="Note content"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  };
});

describe('NoteEditorPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a new note and navigates back to dashboard', async () => {
    try {
      const user = userEvent.setup();
      createNoteRequest.mockResolvedValueOnce({ id: 1, title: 'My Note' });

      render(
        <MemoryRouter initialEntries={['/notes/new']}>
          <Routes>
            <Route path="/notes/new" element={<NoteEditorPage />} />
            <Route path="/dashboard" element={<div>Dashboard View</div>} />
          </Routes>
        </MemoryRouter>,
      );

      await user.type(screen.getByLabelText(/title/i), 'My Note');
      await user.type(screen.getByLabelText(/note content/i), '<p>Hello</p>');
      await user.click(screen.getByRole('button', { name: /save/i }));

      expect(createNoteRequest).toHaveBeenCalledWith({
        title: 'My Note',
        content: '<p>Hello</p>',
      });
      expect(await screen.findByText('Dashboard View')).toBeInTheDocument();
    } catch (err) {
      throw err;
    }
  });

  it('returns to dashboard when Cancel is clicked', async () => {
    try {
      const user = userEvent.setup();

      render(
        <MemoryRouter initialEntries={['/notes/new']}>
          <Routes>
            <Route path="/notes/new" element={<NoteEditorPage />} />
            <Route path="/dashboard" element={<div>Dashboard View</div>} />
          </Routes>
        </MemoryRouter>,
      );

      await user.click(screen.getByRole('button', { name: /cancel/i }));

      expect(await screen.findByText('Dashboard View')).toBeInTheDocument();
    } catch (err) {
      throw err;
    }
  });
});
