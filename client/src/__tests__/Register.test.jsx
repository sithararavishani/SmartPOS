import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import Register from '../pages/Register';

const mockRegister = vi.fn();

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ register: mockRegister }),
}));

describe('Register Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders name, email, password, and role select with admin/manager/cashier', () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    expect(screen.getByPlaceholderText('John Doe')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('john@smartpos.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Admin' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Manager' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Cashier' })).toBeInTheDocument();
  });

  test('submitting calls register', async () => {
    mockRegister.mockResolvedValueOnce({ role: 'manager' });
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText('John Doe'), 'Jane Doe');
    await user.type(
      screen.getByPlaceholderText('john@smartpos.com'),
      'jane@smartpos.com'
    );
    await user.type(screen.getByPlaceholderText('••••••••'), 'Password123');
    await user.selectOptions(screen.getByRole('combobox'), 'manager');
    await user.click(screen.getByRole('button', { name: /register/i }));

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        name: 'Jane Doe',
        email: 'jane@smartpos.com',
        password: 'Password123',
        role: 'manager',
      });
    });
  });
});
