import React, { useState, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  ComposedChart,
} from 'recharts';
import { PesoResponse } from '../services/pesoApi';

interface GraficoProps {
  dados: PesoResponse[];
  tipoAjuste: 'nenhum' | 'linear' | 'quadratica' | 'cubica' | 'arima' | 'prophet';
  onClickPonto: (data: string, peso: number) => void;
}

interface DataPoint {
  data: string;
  dataFormatada: string;
  peso: number;
  tendencia?: number;
}

export const Grafico: React.FC<GraficoProps> = ({ dados, tipoAjuste, onClickPonto }) => {
  const dataChart: DataPoint[] = useMemo(() => {
    if (dados.length === 0) return [];

    // Formata dados para o gráfico
    let chartData = dados.map((d) => ({
      data: d.data,
      dataFormatada: new Date(d.data).toLocaleDateString('pt-BR'),
      peso: d.peso,
    }));

    // Calcula tendência se solicitado
    if (tipoAjuste !== 'nenhum' && chartData.length > 2) {
      const y = chartData.map((d) => d.peso);

      if (tipoAjuste === 'arima') {
        // Use exponential smoothing for ARIMA-like smoothing
        const smoothed = exponentialSmoothing(y, 0.3);
        chartData = chartData.map((d, i) => ({
          ...d,
          tendencia: smoothed[i],
        }));
      } else if (tipoAjuste === 'prophet') {
        // Use Prophet-like trend + seasonal decomposition
        const forecast = prophetForecast(y);
        chartData = chartData.map((d, i) => ({
          ...d,
          tendencia: forecast[i],
        }));
      } else {
        // Fit polynomial for other types
        const x = chartData.map((_, i) => i);
        const grau = tipoAjuste === 'linear' ? 1 : tipoAjuste === 'quadratica' ? 2 : 3;

        const coeffs = polyfit(x, y, grau);
        const poly = createPolynomial(coeffs);

        chartData = chartData.map((d, i) => ({
          ...d,
          tendencia: poly(i),
        }));
      }
    }

    return chartData;
  }, [dados, tipoAjuste]);

  const handleClick = (data: any) => {
    onClickPonto(data.data, data.peso);
  };

  // Create a clickable dot component
  const ClickableDot = (props: any) => {
    const { cx, cy, fill, payload, r = 6 } = props;
    
    if (payload && typeof cx === 'number' && typeof cy === 'number') {
      const handleDotClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onClickPonto(payload.data, payload.peso);
      };
      
      return (
        <g style={{ pointerEvents: 'auto' }}>
          <circle
            cx={cx}
            cy={cy}
            r={r + 2}
            fill="transparent"
            style={{ cursor: 'pointer', pointerEvents: 'auto' }}
            onClick={handleDotClick}
          />
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill={fill}
            stroke="white"
            strokeWidth={2}
            style={{ cursor: 'pointer', pointerEvents: 'auto' }}
            onClick={handleDotClick}
          />
        </g>
      );
    }
    return null;
  };

  // Calculate Y-axis domain based on data
  const yAxisDomain = useMemo(() => {
    if (dataChart.length === 0) return [0, 100];
    
    const allValues = dataChart.flatMap((d) => [
      d.peso,
      ...(d.tendencia ? [d.tendencia] : []),
    ]);
    
    const minValue = Math.min(...allValues);
    const maxValue = Math.max(...allValues);
    const padding = (maxValue - minValue) * 0.1; // 10% padding
    
    return [
      Math.max(0, minValue - padding),
      maxValue + padding,
    ];
  }, [dataChart]);

  return (
    <div className="w-full h-full bg-white rounded-lg shadow p-4">
      <h2 className="text-xl font-bold mb-4 text-gray-800">Evolução do Peso</h2>
      {dataChart.length === 0 ? (
        <div className="flex items-center justify-center h-full text-gray-500">
          Nenhum dado encontrado para o período
        </div>
      ) : (
        <div style={{ height: 'calc(100% - 50px)' }}>
          <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={dataChart} margin={{ top: 5, right: 30, left: 0, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="dataFormatada"
              angle={-45}
              textAnchor="end"
              height={100}
              tick={{ fontSize: 12 }}
            />
            <YAxis
              domain={[yAxisDomain[0], yAxisDomain[1]]}
              label={{ value: 'Peso (kg)', angle: -90, position: 'insideLeft', fontSize: 12 }}
              tickFormatter={(value) => value.toLocaleString('pt-BR')}
              tick={{ fontSize: 12 }}
            />
            <Tooltip
              formatter={(value, name) => {
                if (typeof value === 'number') {
                  return [value.toLocaleString('pt-BR'), name === 'peso' ? 'Peso' : 'Tendência'];
                }
                return value;
              }}
              labelFormatter={(label) => `Data: ${label}`}
              contentStyle={{ fontSize: 12 }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="peso"
              stroke="#3b82f6"
              dot={<ClickableDot fill="#3b82f6" r={6} />}
              activeDot={<ClickableDot fill="#2563eb" r={8} />}
              name="Peso"
              isAnimationActive={true}
            />
            {tipoAjuste !== 'nenhum' && (
              <Line
                type="monotone"
                dataKey="tendencia"
                stroke="#ef4444"
                strokeDasharray="5 5"
                dot={false}
                name={`Tendência ${tipoAjuste === 'prophet' ? 'Prophet' : tipoAjuste.charAt(0).toUpperCase() + tipoAjuste.slice(1)}`}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

// Polynomial fitting functions
function polyfit(x: number[], y: number[], degree: number): number[] {
  const n = x.length;
  const matrix: number[][] = [];

  for (let i = 0; i <= degree; i++) {
    const row: number[] = [];
    for (let j = 0; j <= degree; j++) {
      let sum = 0;
      for (let k = 0; k < n; k++) {
        sum += Math.pow(x[k], i + j);
      }
      row.push(sum);
    }

    let sum = 0;
    for (let k = 0; k < n; k++) {
      sum += Math.pow(x[k], i) * y[k];
    }
    row.push(sum);
    matrix.push(row);
  }

  // Gaussian elimination
  const coeffs = gaussianElimination(matrix);
  return coeffs;
}

function gaussianElimination(matrix: number[][]): number[] {
  const n = matrix.length;

  for (let i = 0; i < n; i++) {
    let max = Math.abs(matrix[i][i]);
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(matrix[k][i]) > max) {
        max = Math.abs(matrix[k][i]);
        maxRow = k;
      }
    }

    [matrix[i], matrix[maxRow]] = [matrix[maxRow], matrix[i]];

    for (let k = i + 1; k < n; k++) {
      const c = matrix[k][i] / matrix[i][i];
      for (let j = i; j < n + 1; j++) {
        matrix[k][j] -= c * matrix[i][j];
      }
    }
  }

  const solution: number[] = [];
  for (let i = n - 1; i >= 0; i--) {
    solution[i] = matrix[i][n];
    for (let j = i + 1; j < n; j++) {
      solution[i] -= matrix[i][j] * solution[j];
    }
    solution[i] /= matrix[i][i];
  }

  return solution;
}

function createPolynomial(coeffs: number[]) {
  return (x: number) => {
    let result = 0;
    for (let i = 0; i < coeffs.length; i++) {
      result += coeffs[i] * Math.pow(x, i);
    }
    return result;
  };
}

// Exponential smoothing for ARIMA-like trend estimation
function exponentialSmoothing(data: number[], alpha: number = 0.3): number[] {
  if (data.length === 0) return [];
  
  const smoothed: number[] = [];
  smoothed[0] = data[0];
  
  for (let i = 1; i < data.length; i++) {
    smoothed[i] = alpha * data[i] + (1 - alpha) * smoothed[i - 1];
  }
  
  return smoothed;
}

// Prophet-like forecasting with trend and seasonal components
function prophetForecast(data: number[]): number[] {
  if (data.length === 0) return [];
  
  const n = data.length;
  
  // Step 1: Extract trend using LOESS-like smoothing
  const trend = extractTrend(data);
  
  // Step 2: Calculate detrended data (residuals)
  const detrended = data.map((val, i) => val - trend[i]);
  
  // Step 3: Detect seasonal pattern (smooth residuals)
  const seasonal = exponentialSmoothing(detrended, 0.2);
  
  // Step 4: Combine trend + seasonal components
  const forecast = trend.map((t, i) => t + seasonal[i] * 0.5); // 50% weight to seasonal
  
  return forecast;
}

// Extract trend using weighted moving average (LOESS-like)
function extractTrend(data: number[]): number[] {
  if (data.length === 0) return [];
  if (data.length <= 3) return [...data];
  
  const trend: number[] = [];
  const windowSize = Math.max(3, Math.floor(data.length / 5)); // Adaptive window size
  
  for (let i = 0; i < data.length; i++) {
    const start = Math.max(0, i - windowSize);
    const end = Math.min(data.length, i + windowSize + 1);
    const window = data.slice(start, end);
    
    // Weighted moving average (center points have more weight)
    let sum = 0;
    let weightSum = 0;
    for (let j = 0; j < window.length; j++) {
      const distance = Math.abs(j - (i - start));
      const weight = 1 / (1 + distance);
      sum += window[j] * weight;
      weightSum += weight;
    }
    
    trend[i] = sum / weightSum;
  }
  
  return trend;
}
