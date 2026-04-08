import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { AuthProvider } from '../contexts/AuthContext';
import { GoogleOAuthProvider } from '@react-oauth/google';

// Custom render function that includes all providers
const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <GoogleOAuthProvider clientId="test-client-id">
      <AuthProvider>{children}</AuthProvider>
    </GoogleOAuthProvider>
  );
};

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options });

export * from '@testing-library/react';
export { customRender as render };

// Mock data generators
export const createMockWeightRecord = (overrides = {}) => {
  return {
    data: '2024-01-01',
    peso: 80,
    ...overrides,
  };
};

export const createMockUser = (overrides = {}) => {
  return {
    name: 'Test User',
    email: 'test@example.com',
    picture: 'https://example.com/picture.jpg',
    ...overrides,
  };
};

// API response mocks
export const mockApiResponses = {
  getDados: {
    data: [
      createMockWeightRecord({ data: '2024-01-01', peso: 80 }),
      createMockWeightRecord({ data: '2024-01-02', peso: 79.5 }),
    ],
  },
  salvarRegistro: {
    data: { message: 'Sucesso' },
  },
  deletarRegistro: {
    data: { message: 'Deletado' },
  },
  importarCSV: {
    data: { importados: 10 },
  },
};
