import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { vi } from 'vitest';
import ProtectedRoute from '../components/ProtectedRoute';
import RoleRoute from '../components/RoleRoute';

let mockAuth = { user: null, loading: false };

vi.mock('../context/AuthContext', () => ({
  useAuth: () => mockAuth,
}));

describe('ProtectedRoute & RoleRoute', () => {
  test('ProtectedRoute redirects to /login when not authenticated', () => {
    mockAuth = { user: null, loading: false };
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/login" element={<div>Login Screen</div>} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <div>Secret Dashboard</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
    expect(screen.queryByText('Secret Dashboard')).not.toBeInTheDocument();
  });

  test('RoleRoute redirects to /dashboard when role is not allowed', () => {
    mockAuth = { user: { name: 'Cashier', role: 'cashier' }, loading: false };
    render(
      <MemoryRouter initialEntries={['/reports']}>
        <Routes>
          <Route path="/dashboard" element={<div>Dashboard Fallback</div>} />
          <Route
            path="/reports"
            element={
              <RoleRoute allow={['admin', 'manager']}>
                <div>Reports Page</div>
              </RoleRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Dashboard Fallback')).toBeInTheDocument();
    expect(screen.queryByText('Reports Page')).not.toBeInTheDocument();
  });
});
