import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { AuthProvider, useAuth } from '../AuthContext';

// Test component that uses useAuth hook
const TestComponent = () => {
  const { user, isAuthenticated, login, logout } = useAuth();

  return (
    <div>
      {isAuthenticated ? (
        <>
          <div data-testid="user-info">
            {user?.name} ({user?.email})
          </div>
          <button onClick={logout} data-testid="logout-btn">
            Logout
          </button>
        </>
      ) : (
        <div data-testid="not-authenticated">Not logged in</div>
      )}
    </div>
  );
};

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  test('provides unauthenticated state initially', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByTestId('not-authenticated')).toBeInTheDocument();
  });

  test('persists user data in localStorage', () => {
    const userData = {
      name: 'John Doe',
      email: 'john@example.com',
      picture: 'https://example.com/pic.jpg',
    };

    localStorage.setItem(
      'auth',
      JSON.stringify({
        user: userData,
        token: 'mock-token',
      })
    );

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByText(/John Doe/i)).toBeInTheDocument();
  });

  test('clears localStorage on logout', () => {
    localStorage.setItem(
      'auth',
      JSON.stringify({
        user: { name: 'John Doe', email: 'john@example.com', picture: '' },
        token: 'mock-token',
      })
    );

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    const logoutBtn = screen.getByTestId('logout-btn');
    fireEvent.click(logoutBtn);

    expect(localStorage.getItem('auth')).toBeNull();
  });
});
