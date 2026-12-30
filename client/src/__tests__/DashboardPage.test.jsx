import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { deleteNoteRequest, fetchNotes } from '../api/notesApi.js';
import DashboardPage from '../pages/DashboardPage.jsx';

jest.mock('../context/AuthContext.jsx', () => ({
  useAuth: () => ({
    user: { id: 1, name: 'Zain', email: 'zain@example.com' },
  }),
}));

jest.mock('../api/notesApi.js', () => ({
  fetchNotes: jest.fn(),
  deleteNoteRequest: jest.fn(),
}));

describe('DashboardPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders fetched notes and allows deleting a note via confirmation modal', async () => {
    try {
      const user = userEvent.setup();
      fetchNotes.mockResolvedValueOnce([
        {
          id: 1,
          title: 'Shopping List',
          content: '<p>Milk and bread</p><script>alert(1)</script>',
          updated_at: '2026-12-11T08:00:00.000Z',
        },
      ]);
      deleteNoteRequest.mockResolvedValueOnce({ message: 'Deleted' });

      render(
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>,
      );

      expect(await screen.findByText('Shopping List')).toBeInTheDocument();
      expect(screen.getByText('Milk and bread')).toBeInTheDocument();
      expect(document.querySelector('script')).toBeNull();

      await user.click(screen.getByRole('button', { name: /delete shopping list/i }));

      const dialog = screen.getByRole('dialog');
      await user.click(within(dialog).getByRole('button', { name: /^delete$/i }));

      expect(deleteNoteRequest).toHaveBeenCalledWith(1);
      expect(screen.queryByText('Shopping List')).not.toBeInTheDocument();
    } catch (err) {
      throw err;
    }
  });

  it('shows empty state when user has no notes', async () => {
    try {
      fetchNotes.mockResolvedValueOnce([]);

      render(
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>,
      );

      expect(await screen.findByText(/no notes yet/i)).toBeInTheDocument();
    } catch (err) {
      throw err;
    }
  });
});
