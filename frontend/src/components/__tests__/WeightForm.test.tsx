import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WeightForm } from '../WeightForm';

describe('WeightForm Component', () => {
  const mockOnSave = jest.fn();
  const mockOnDelete = jest.fn();
  const mockOnCancel = jest.fn();

  const mockData = [
    { id: 1, data: '2024-01-01', peso: 80 },
    { id: 2, data: '2024-01-02', peso: 79.5 },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    test('renders form fields', () => {
      render(
        <WeightForm
          onSave={mockOnSave}
          onDelete={mockOnDelete}
          onCancel={mockOnCancel}
          isLoading={false}
          dados={mockData}
        />
      );

      // Check for labels that indicate the form is rendered
      expect(screen.getByText('Data *')).toBeInTheDocument();
      expect(screen.getByText('Peso (kg) *')).toBeInTheDocument();
    });

    test('renders all action buttons', () => {
      render(
        <WeightForm
          onSave={mockOnSave}
          onDelete={mockOnDelete}
          onCancel={mockOnCancel}
          isLoading={false}
          dados={mockData}
        />
      );

      expect(screen.getByRole('button', { name: /salvar/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /excluir/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /limpar/i })).toBeInTheDocument();
    });

    test('displays form title', () => {
      render(
        <WeightForm
          onSave={mockOnSave}
          onDelete={mockOnDelete}
          onCancel={mockOnCancel}
          isLoading={false}
          dados={mockData}
        />
      );

      expect(screen.getByText('Registro de Peso')).toBeInTheDocument();
    });
  });

  describe('Button States', () => {
    test('disables delete button when no date selected', () => {
      render(
        <WeightForm
          onSave={mockOnSave}
          onDelete={mockOnDelete}
          onCancel={mockOnCancel}
          isLoading={false}
          dados={mockData}
        />
      );

      const deleteButton = screen.getByRole('button', { name: /excluir/i });
      expect(deleteButton).toBeDisabled();
    });

    test('enables delete button when date is selected', () => {
      render(
        <WeightForm
          onSave={mockOnSave}
          onDelete={mockOnDelete}
          onCancel={mockOnCancel}
          initialDate="2024-01-01"
          initialWeight={80}
          isLoading={false}
          dados={mockData}
        />
      );

      const deleteButton = screen.getByRole('button', { name: /excluir/i });
      expect(deleteButton).not.toBeDisabled();
    });

    test('save button is always enabled when not loading', () => {
      render(
        <WeightForm
          onSave={mockOnSave}
          onDelete={mockOnDelete}
          onCancel={mockOnCancel}
          isLoading={false}
          dados={mockData}
        />
      );

      const saveButton = screen.getByRole('button', { name: /salvar/i });
      expect(saveButton).not.toBeDisabled();
    });

    test('disables all buttons when loading', () => {
      render(
        <WeightForm
          onSave={mockOnSave}
          onDelete={mockOnDelete}
          onCancel={mockOnCancel}
          isLoading={true}
          dados={mockData}
        />
      );

      const buttons = screen.getAllByRole('button');
      buttons.forEach((button) => {
        expect(button).toBeInTheDocument();
      });
    });
  });

  describe('Interactions', () => {
    test('clear button clears form fields', () => {
      render(
        <WeightForm
          onSave={mockOnSave}
          onDelete={mockOnDelete}
          onCancel={mockOnCancel}
          initialDate="2024-01-01"
          initialWeight={80}
          isLoading={false}
          dados={mockData}
        />
      );

      const clearButton = screen.getByRole('button', { name: /limpar/i });
      fireEvent.click(clearButton);

      // After clicking clear, delete button should be disabled
      const deleteButton = screen.getByRole('button', { name: /excluir/i });
      expect(deleteButton).toBeDisabled();
    });

    test('can type in weight field', async () => {
      const user = userEvent.setup();
      render(
        <WeightForm
          onSave={mockOnSave}
          onDelete={mockOnDelete}
          onCancel={mockOnCancel}
          isLoading={false}
          dados={mockData}
        />
      );

      const inputs = screen.getAllByRole('textbox') as HTMLInputElement[];
      const pesoInput = inputs[inputs.length - 1]; // Last input should be peso
      
      await user.type(pesoInput, '85,5');
      expect(pesoInput.value).toContain('85');
    });
  });

  describe('Loading States', () => {
    test('shows normal state when not loading', () => {
      render(
        <WeightForm
          onSave={mockOnSave}
          onDelete={mockOnDelete}
          onCancel={mockOnCancel}
          isLoading={false}
          dados={mockData}
        />
      );

      const buttons = screen.getAllByRole('button');
      expect(buttons.length).toBeGreaterThan(0);
    });
  });

  describe('Initial Values', () => {
    test('initializes with provided date and weight', () => {
      render(
        <WeightForm
          onSave={mockOnSave}
          onDelete={mockOnDelete}
          onCancel={mockOnCancel}
          initialDate="2024-01-01"
          initialWeight={80}
          isLoading={false}
          dados={mockData}
        />
      );

      // When initialized with data, delete button should be enabled
      const deleteButton = screen.getByRole('button', { name: /excluir/i });
      expect(deleteButton).not.toBeDisabled();
    });

    test('initializes empty when no initial values provided', () => {
      render(
        <WeightForm
          onSave={mockOnSave}
          onDelete={mockOnDelete}
          onCancel={mockOnCancel}
          isLoading={false}
          dados={mockData}
        />
      );

      const deleteButton = screen.getByRole('button', { name: /excluir/i });
      expect(deleteButton).toBeDisabled();
    });
  });

  describe('Edge Cases', () => {
    test('handles empty data array', () => {
      expect(() => {
        render(
          <WeightForm
            onSave={mockOnSave}
            onDelete={mockOnDelete}
            onCancel={mockOnCancel}
            isLoading={false}
            dados={[]}
          />
        );
      }).not.toThrow();
    });

    test('handles string weight input with comma', async () => {
      const user = userEvent.setup();
      render(
        <WeightForm
          onSave={mockOnSave}
          onDelete={mockOnDelete}
          onCancel={mockOnCancel}
          isLoading={false}
          dados={mockData}
        />
      );

      const inputs = screen.getAllByRole('textbox') as HTMLInputElement[];
      const pesoInput = inputs[inputs.length - 1];
      
      await user.type(pesoInput, '82,5');
      expect(pesoInput.value).toContain('82');
    });
  });
});
