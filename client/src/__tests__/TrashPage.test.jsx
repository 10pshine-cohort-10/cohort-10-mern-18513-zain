import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import {
  emptyTrashRequest,
  fetchTrashedNotes,
  permanentDeleteNoteRequest,
  restoreNoteRequest,
} from '../api/notesApi.js';
import TrashPage from '../pages/TrashPage.jsx';

jest.mock('../api/notesApi.js', () => ({
  fetchTrashedNotes: jest.fn(),
  restoreNoteRequest: jest.fn(),
  permanentDeleteNoteRequest: jest.fn(),
  emptyTrashRequest: jest.fn(),
}));

describe('TrashPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('restores a trashed note', async () => {
    try {
      const user = userEvent.setup();
      fetchTrashedNotes.mockResolvedValueOnce([
        {
          id: 5,
          title: 'Old Draft',
          content: '<p>Keep me</p>',
          deleted_at: '2026-12-20T08:00:00.000Z',
        },
      ]);
      restoreNoteRequest.mockResolvedValueOnce({ id: 5, title: 'Old Draft' });

      render(
        <MemoryRouter>
          <TrashPage />
        </MemoryRouter>,
      );

      expect(await screen.findByText('Old Draft')).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: /restore old draft/i }));

      expect(restoreNoteRequest).toHaveBeenCalledWith(5);
      expect(screen.queryByText('Old Draft')).not.toBeInTheDocument();
    } catch (err) {
      throw err;
    }
  });

  it('permanently deletes a note after confirming in the modal', async () => {
    try {
      const user = userEvent.setup();
      fetchTrashedNotes.mockResolvedValueOnce([
        {
          id: 6,
          title: 'Scratchpad',
          content: '<p>Remove me</p>',
          deleted_at: '2026-12-20T08:00:00.000Z',
        },
      ]);
      permanentDeleteNoteRequest.mockResolvedValueOnce({
        message: 'Note permanently deleted',
      });

      render(
        <MemoryRouter>
          <TrashPage />
        </MemoryRouter>,
      );

      expect(await screen.findByText('Scratchpad')).toBeInTheDocument();
      await user.click(
        screen.getByRole('button', { name: /delete scratchpad forever/i }),
      );

      const dialog = screen.getByRole('dialog');
      await user.click(
        within(dialog).getByRole('button', { name: /delete forever/i }),
      );

      expect(permanentDeleteNoteRequest).toHaveBeenCalledWith(6);
      expect(screen.queryByText('Scratchpad')).not.toBeInTheDocument();
    } catch (err) {
      throw err;
    }
  });

  it('empties trash when confirmed', async () => {
    try {
      const user = userEvent.setup();
      fetchTrashedNotes.mockResolvedValueOnce([
        {
          id: 7,
          title: 'Temp',
          content: '<p>Gone</p>',
          deleted_at: '2026-12-20T08:00:00.000Z',
        },
      ]);
      emptyTrashRequest.mockResolvedValueOnce({ deletedCount: 1 });

      render(
        <MemoryRouter>
          <TrashPage />
        </MemoryRouter>,
      );

      expect(await screen.findByText('Temp')).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: /empty trash/i }));

      const dialog = screen.getByRole('dialog');
      await user.click(within(dialog).getByRole('button', { name: /empty trash/i }));

      expect(emptyTrashRequest).toHaveBeenCalledTimes(1);
      expect(await screen.findByText(/trash is empty/i)).toBeInTheDocument();
    } catch (err) {
      throw err;
    }
  });
});
