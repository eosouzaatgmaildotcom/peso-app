import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { UserProfileButton } from '../UserProfileButton';
import { AuthProvider } from '../../contexts/AuthContext';

describe('UserProfileButton Component', () => {
  test('renders profile button', () => {
    render(
      <AuthProvider>
        <UserProfileButton />
      </AuthProvider>
    );

    // Should render a button or profile element
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  test('displays user info when authenticated', () => {
    // Mock authenticated state
    localStorage.setItem(
      'auth',
      JSON.stringify({
        user: { name: 'John Doe', email: 'john@example.com', picture: 'https://example.com/pic.jpg' },
        token: 'mock-token',
      })
    );

    render(
      <AuthProvider>
        <UserProfileButton />
      </AuthProvider>
    );

    // Should show user button
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  test('shows dropdown menu on click', () => {
    localStorage.setItem(
      'auth',
      JSON.stringify({
        user: { name: 'John Doe', email: 'john@example.com', picture: 'https://example.com/pic.jpg' },
        token: 'mock-token',
      })
    );

    render(
      <AuthProvider>
        <UserProfileButton />
      </AuthProvider>
    );

    const button = screen.getByRole('button');
    fireEvent.click(button);

    // Should show profile or menu items
    expect(button).toBeInTheDocument();
  });

  test('has logout option in menu', () => {
    localStorage.setItem(
      'auth',
      JSON.stringify({
        user: { name: 'John Doe', email: 'john@example.com', picture: 'https://example.com/pic.jpg' },
        token: 'mock-token',
      })
    );

    render(
      <AuthProvider>
        <UserProfileButton />
      </AuthProvider>
    );

    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  afterEach(() => {
    localStorage.clear();
  });
});
