import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import SignupPage from '../pages/SignupPage.jsx';

const mockSignup = jest.fn();

jest.mock('../context/AuthContext.jsx', () => ({
  useAuth: () => ({
    user: null,
    signup: mockSignup,
  }),
}));

describe('SignupPage', () => {
  beforeEach(() => {
    mockSignup.mockReset();
  });

  it('shows validation error when password is shorter than 6 characters', async () => {
    try {
      const user = userEvent.setup();

      render(
        <MemoryRouter>
          <SignupPage />
        </MemoryRouter>,
      );

      await user.type(screen.getByLabelText(/name/i), 'Zain');
      await user.type(screen.getByLabelText(/email/i), 'zain@example.com');
      await user.type(screen.getByLabelText(/password/i), '123');
      await user.click(screen.getByRole('button', { name: /sign up/i }));

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Password must be at least 6 characters long.',
      );
      expect(mockSignup).not.toHaveBeenCalled();
    } catch (err) {
      throw err;
    }
  });

  it('calls signup with trimmed name and email', async () => {
    try {
      const user = userEvent.setup();
      mockSignup.mockResolvedValueOnce({ id: 1, name: 'Zain' });

      render(
        <MemoryRouter>
          <SignupPage />
        </MemoryRouter>,
      );

      await user.type(screen.getByLabelText(/name/i), '  Zain  ');
      await user.type(screen.getByLabelText(/email/i), 'zain@example.com');
      await user.type(screen.getByLabelText(/password/i), 'password123');
      await user.click(screen.getByRole('button', { name: /sign up/i }));

      expect(mockSignup).toHaveBeenCalledWith({
        name: 'Zain',
        email: 'zain@example.com',
        password: 'password123',
      });
    } catch (err) {
      throw err;
    }
  });
});
