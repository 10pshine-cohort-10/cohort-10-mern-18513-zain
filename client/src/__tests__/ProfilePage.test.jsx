import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ProfilePage from '../pages/ProfilePage.jsx';

const mockLogout = jest.fn();

jest.mock('../context/AuthContext.jsx', () => ({
  useAuth: () => ({
    user: {
      id: 1,
      name: 'Zain',
      email: 'zain@example.com',
      created_at: '2026-12-01T10:00:00.000Z',
    },
    logout: mockLogout,
  }),
}));

describe('ProfilePage', () => {
  beforeEach(() => {
    mockLogout.mockReset();
  });

  it('renders user details and logs out when clicking Log Out', async () => {
    try {
      const user = userEvent.setup();
      mockLogout.mockResolvedValueOnce();

      render(
        <MemoryRouter>
          <ProfilePage />
        </MemoryRouter>,
      );

      expect(screen.getByText('Zain')).toBeInTheDocument();
      expect(screen.getByText('zain@example.com')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: /log out/i }));

      expect(mockLogout).toHaveBeenCalledTimes(1);
    } catch (err) {
      throw err;
    }
  });
});
