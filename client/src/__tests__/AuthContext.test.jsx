import { renderHook, act } from '@testing-library/react';
import { vi } from 'vitest';
import { AuthProvider, useAuth } from '../context/AuthContext';
import api from '../services/api';

vi.mock('../services/api', () => ({
  default: {
    post: vi.fn(),
  },
}));

const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  test('login stores token, refreshToken, and user in localStorage', async () => {
    const mockUser = {
      _id: '1',
      name: 'Admin User',
      email: 'admin@test.com',
      role: 'admin',
      token: 'jwt-token',
      refreshToken: 'refresh-token',
    };
    api.post.mockResolvedValueOnce({ data: mockUser });

    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.login('admin@test.com', 'Password123');
    });

    expect(api.post).toHaveBeenCalledWith('/auth/login', {
      email: 'admin@test.com',
      password: 'Password123',
    });
    expect(localStorage.getItem('token')).toBe('jwt-token');
    expect(localStorage.getItem('refreshToken')).toBe('refresh-token');
    expect(JSON.parse(localStorage.getItem('user'))).toEqual(mockUser);
    expect(result.current.user).toEqual(mockUser);
  });

  test('register calls api and sets user', async () => {
    const mockUser = {
      _id: '2',
      name: 'Cashier',
      email: 'cashier@test.com',
      role: 'cashier',
      token: 'reg-token',
      refreshToken: 'reg-refresh',
    };
    api.post.mockResolvedValueOnce({ data: mockUser });

    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.register({
        name: 'Cashier',
        email: 'cashier@test.com',
        password: 'Password123',
        role: 'cashier',
      });
    });

    expect(api.post).toHaveBeenCalledWith('/auth/register', {
      name: 'Cashier',
      email: 'cashier@test.com',
      password: 'Password123',
      role: 'cashier',
    });
    expect(result.current.user).toEqual(mockUser);
  });

  test('logout clears localStorage and user', async () => {
    localStorage.setItem('token', 'jwt-token');
    localStorage.setItem('refreshToken', 'refresh-token');
    localStorage.setItem('user', JSON.stringify({ name: 'Admin' }));

    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => {
      result.current.logout();
    });

    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('refreshToken')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
    expect(result.current.user).toBeNull();
  });
});
