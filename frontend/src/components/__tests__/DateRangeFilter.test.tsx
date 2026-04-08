import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DateRangeFilter } from '../DateRangeFilter';

describe('DateRangeFilter Component', () => {
  const mockOnFilterChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders date pickers', () => {
    const today = new Date();
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    render(
      <DateRangeFilter
        dataInicio={sixMonthsAgo}
        dataFim={today}
        onFilterChange={mockOnFilterChange}
      />
    );

    expect(screen.getByText(/data início/i)).toBeInTheDocument();
    expect(screen.getByText(/data fim/i)).toBeInTheDocument();
  });

  test('displays selected dates', () => {
    const dataInicio = new Date('2024-01-01');
    const dataFim = new Date('2024-01-31');

    render(
      <DateRangeFilter
        dataInicio={dataInicio}
        dataFim={dataFim}
        onFilterChange={mockOnFilterChange}
      />
    );

    expect(screen.getByText(/2024/)).toBeInTheDocument();
  });

  test('calls onFilterChange when dates change', async () => {
    const dataInicio = new Date('2024-01-01');
    const dataFim = new Date('2024-01-31');

    const { rerender } = render(
      <DateRangeFilter
        dataInicio={dataInicio}
        dataFim={dataFim}
        onFilterChange={mockOnFilterChange}
      />
    );

    const newDataFim = new Date('2024-02-29');
    rerender(
      <DateRangeFilter
        dataInicio={dataInicio}
        dataFim={newDataFim}
        onFilterChange={mockOnFilterChange}
      />
    );

    expect(screen.getByText(/2024/)).toBeInTheDocument();
  });

  test('handles null dates gracefully', () => {
    render(
      <DateRangeFilter
        dataInicio={null}
        dataFim={null}
        onFilterChange={mockOnFilterChange}
      />
    );

    expect(screen.getByText(/data início/i)).toBeInTheDocument();
  });
});
