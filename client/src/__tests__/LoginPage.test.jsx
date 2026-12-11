import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from '../pages/LoginPage.jsx';

const mockLogin = jest.fn();

jest.mock('../context/AuthContext.jsx', () => ({
  useAuth: () => ({
    user: null,
    login: mockLogin,
  }),
}));

describe('LoginPage', () => {
  beforeEach(() => {
    mockLogin.mockReset();
  });

  it('submits email and password when form is filled', async () => {
    try {
      const user = userEvent.setup();
      mockLogin.mockResolvedValueOnce({ id: 1, name: 'Zain' });

      render(
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>,
      );

      await user.type(screen.getByLabelText(/email/i), 'zain@example.com');
      await user.type(screen.getByLabelText(/password/i), 'password123');
      await user.click(screen.getByRole('button', { name: /log in/i }));

      expect(mockLogin).toHaveBeenCalledWith({
        email: 'zain@example.com',
        password: 'password123',
      });
    } catch (err) {
      throw err;
    }
  });

  it('shows an error alert when login fails', async () => {
    try {
      const user = userEvent.setup();
      mockLogin.mockRejectedValueOnce({
        response: { data: { error: 'Invalid email or password' } },
      });

      render(
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>,
      );

      await user.type(screen.getByLabelText(/email/i), 'zain@example.com');
      await user.type(screen.getByLabelText(/password/i), 'wrongpass');
      await user.click(screen.getByRole('button', { name: /log in/i }));

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Invalid email or password',
      );
    } catch (err) {
      throw err;
    }
  });
});
