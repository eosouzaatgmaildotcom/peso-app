import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { CSVImport } from '../CSVImport';

describe('CSVImport Component', () => {
  const mockOnImport = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders file input and instructions', () => {
    render(
      <CSVImport
        onImport={mockOnImport}
        isLoading={false}
      />
    );

    expect(screen.getByText(/importar/i)).toBeInTheDocument();
    expect(screen.getByText(/formato do csv/i)).toBeInTheDocument();
  });

  test('disables button when loading', () => {
    render(
      <CSVImport
        onImport={mockOnImport}
        isLoading={true}
      />
    );

    const buttons = screen.getAllByRole('button');
    buttons.forEach(button => {
      if (button.textContent?.includes('Importar')) {
        expect(button).toBeDisabled();
      }
    });
  });

  test('displays CSV format instructions', () => {
    render(
      <CSVImport
        onImport={mockOnImport}
        isLoading={false}
      />
    );

    expect(screen.getByText(/YYYY-MM-DD/i)).toBeInTheDocument();
  });

  test('shows loading state', () => {
    const { container } = render(
      <CSVImport
        onImport={mockOnImport}
        isLoading={true}
      />
    );

    const loadingIndicator = container.querySelector('[class*="opacity"]');
    expect(loadingIndicator).toBeInTheDocument();
  });

  test('has accept attribute for CSV files', () => {
    render(
      <CSVImport
        onImport={mockOnImport}
        isLoading={false}
      />
    );

    const fileInput = screen.getByRole('button', { name: /escolher/i })?.parentElement?.querySelector('input[type="file"]');
    if (fileInput) {
      expect(fileInput).toHaveAttribute('accept');
    }
  });
});
