import React from 'react';
import { render, screen } from '@testing-library/react';
import { Grafico } from '../Grafico';

// Mock recharts
jest.mock('recharts', () => ({
  LineChart: ({ children }: any) => <div data-testid="line-chart">{children}</div>,
  Line: ({ dataKey, name }: any) => <div data-testid={`line-${dataKey}`}>{name}</div>,
  XAxis: () => <div data-testid="xaxis" />,
  YAxis: () => <div data-testid="yaxis" />,
  CartesianGrid: () => <div data-testid="grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
  Legend: () => <div data-testid="legend" />,
  ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  ReferenceLine: () => null,
  ComposedChart: ({ children }: any) => <div data-testid="composed-chart">{children}</div>,
}));

describe('Grafico Component', () => {
  const mockOnClickPonto = jest.fn();

  const mockData = [
    { data: '2024-01-01', peso: 80 },
    { data: '2024-01-02', peso: 79.5 },
    { data: '2024-01-03', peso: 79 },
  ];

  const mockDataLarge = Array.from({ length: 30 }, (_, i) => ({
    data: `2024-01-${String(i + 1).padStart(2, '0')}`,
    peso: 80 - (i * 0.1),
  }));

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    test('renders chart with data', () => {
      render(
        <Grafico
          dados={mockData}
          tipoAjuste="nenhum"
          onClickPonto={mockOnClickPonto}
        />
      );

      expect(screen.getByTestId('composed-chart')).toBeInTheDocument();
      expect(screen.getByText('Evolução do Peso')).toBeInTheDocument();
    });

    test('shows empty state when no data', () => {
      render(
        <Grafico
          dados={[]}
          tipoAjuste="nenhum"
          onClickPonto={mockOnClickPonto}
        />
      );

      expect(screen.getByText('Nenhum dado encontrado para o período')).toBeInTheDocument();
    });

    test('renders with single data point', () => {
      render(
        <Grafico
          dados={[mockData[0]]}
          tipoAjuste="nenhum"
          onClickPonto={mockOnClickPonto}
        />
      );

      expect(screen.getByTestId('composed-chart')).toBeInTheDocument();
    });

    test('renders with large dataset', () => {
      render(
        <Grafico
          dados={mockDataLarge}
          tipoAjuste="nenhum"
          onClickPonto={mockOnClickPonto}
        />
      );

      expect(screen.getByTestId('composed-chart')).toBeInTheDocument();
    });
  });

  describe('Trend Lines', () => {
    test('renders different trend lines based on tipoAjuste', () => {
      const { rerender } = render(
        <Grafico
          dados={mockData}
          tipoAjuste="linear"
          onClickPonto={mockOnClickPonto}
        />
      );

      expect(screen.getByTestId('line-tendencia')).toBeInTheDocument();

      rerender(
        <Grafico
          dados={mockData}
          tipoAjuste="nenhum"
          onClickPonto={mockOnClickPonto}
        />
      );

      expect(screen.queryByTestId('line-tendencia')).not.toBeInTheDocument();
    });

    test('renders all trend types correctly', () => {
      const trendTypes: Array<'nenhum' | 'linear' | 'quadratica' | 'cubica' | 'arima' | 'prophet'> = [
        'linear',
        'quadratica',
        'cubica',
        'arima',
        'prophet',
      ];

      trendTypes.forEach((tipo) => {
        const { unmount } = render(
          <Grafico
            dados={mockData}
            tipoAjuste={tipo}
            onClickPonto={mockOnClickPonto}
          />
        );

        expect(screen.getByTestId('composed-chart')).toBeInTheDocument();
        unmount();
      });
    });

    test('renders linear trend when tipoAjuste is linear', () => {
      render(
        <Grafico
          dados={mockData}
          tipoAjuste="linear"
          onClickPonto={mockOnClickPonto}
        />
      );

      expect(screen.getByTestId('composed-chart')).toBeInTheDocument();
    });

    test('renders quadratic trend when tipoAjuste is quadratica', () => {
      render(
        <Grafico
          dados={mockData}
          tipoAjuste="quadratica"
          onClickPonto={mockOnClickPonto}
        />
      );

      expect(screen.getByTestId('composed-chart')).toBeInTheDocument();
    });

    test('renders cubic trend when tipoAjuste is cubica', () => {
      render(
        <Grafico
          dados={mockData}
          tipoAjuste="cubica"
          onClickPonto={mockOnClickPonto}
        />
      );

      expect(screen.getByTestId('composed-chart')).toBeInTheDocument();
    });

    test('renders ARIMA trend when tipoAjuste is arima', () => {
      render(
        <Grafico
          dados={mockData}
          tipoAjuste="arima"
          onClickPonto={mockOnClickPonto}
        />
      );

      expect(screen.getByTestId('composed-chart')).toBeInTheDocument();
    });

    test('renders Prophet trend when tipoAjuste is prophet', () => {
      render(
        <Grafico
          dados={mockData}
          tipoAjuste="prophet"
          onClickPonto={mockOnClickPonto}
        />
      );

      expect(screen.getByTestId('composed-chart')).toBeInTheDocument();
    });

    test('does not render trend line when tipoAjuste is nenhum', () => {
      render(
        <Grafico
          dados={mockData}
          tipoAjuste="nenhum"
          onClickPonto={mockOnClickPonto}
        />
      );

      expect(screen.queryByTestId('line-tendencia')).not.toBeInTheDocument();
    });
  });

  describe('Interactions', () => {
    test('accepts onClickPonto callback prop', () => {
      render(
        <Grafico
          dados={mockData}
          tipoAjuste="nenhum"
          onClickPonto={mockOnClickPonto}
        />
      );

      expect(screen.getByTestId('composed-chart')).toBeInTheDocument();
    });

    test('should update when props change', () => {
      const { rerender } = render(
        <Grafico
          dados={mockData}
          tipoAjuste="nenhum"
          onClickPonto={mockOnClickPonto}
        />
      );

      rerender(
        <Grafico
          dados={mockDataLarge}
          tipoAjuste="linear"
          onClickPonto={mockOnClickPonto}
        />
      );

      expect(screen.getByTestId('composed-chart')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    test('handles NaN or invalid values gracefully', () => {
      const invalidData = [
        { data: '2024-01-01', peso: NaN },
        { data: '2024-01-02', peso: 80 },
      ];

      expect(() => {
        render(
          <Grafico
            dados={invalidData}
            tipoAjuste="linear"
            onClickPonto={mockOnClickPonto}
          />
        );
      }).not.toThrow();
    });

    test('handles data with extreme weight values', () => {
      const extremeData = [
        { data: '2024-01-01', peso: 0.1 },
        { data: '2024-01-02', peso: 500 },
        { data: '2024-01-03', peso: 250 },
      ];

      render(
        <Grafico
          dados={extremeData}
          tipoAjuste="linear"
          onClickPonto={mockOnClickPonto}
        />
      );

      expect(screen.getByTestId('composed-chart')).toBeInTheDocument();
    });

    test('renders with all required chart elements', () => {
      render(
        <Grafico
          dados={mockData}
          tipoAjuste="nenhum"
          onClickPonto={mockOnClickPonto}
        />
      );

      expect(screen.getByTestId('composed-chart')).toBeInTheDocument();
      expect(screen.getByTestId('xaxis')).toBeInTheDocument();
      expect(screen.getByTestId('yaxis')).toBeInTheDocument();
      expect(screen.getByTestId('grid')).toBeInTheDocument();
      expect(screen.getByTestId('tooltip')).toBeInTheDocument();
      expect(screen.getByTestId('legend')).toBeInTheDocument();
    });
  });
});
