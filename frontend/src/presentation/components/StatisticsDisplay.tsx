/**
 * StatisticsDisplay Component
 * 
 * Presentation Layer - Pure UI component
 * Follows Single Responsibility: only displays statistics
 * No business logic, no API calls
 */

import React from 'react';
import { WeightStatistics } from '../../domain/models';

interface StatisticsDisplayProps {
  statistics: WeightStatistics;
  isLoading?: boolean;
}

export const StatisticsDisplay: React.FC<StatisticsDisplayProps> = ({
  statistics,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow p-6 mt-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Estatísticas</h3>
        <div className="text-center text-gray-500">Carregando...</div>
      </div>
    );
  }

  if (statistics.total === 0) {
    return null;
  }

  const formatWeight = (peso: number): string => {
    return peso.toLocaleString('pt-BR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 mt-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Estatísticas</h3>
      <table className="w-full text-sm">
        <tbody>
          <tr className="border-b border-gray-200 hover:bg-gray-50">
            <td className="px-4 py-2 text-gray-700 font-medium">Total</td>
            <td className="px-4 py-2 text-gray-900 font-semibold">
              {statistics.total} registros
            </td>
          </tr>
          <tr className="border-b border-gray-200 hover:bg-gray-50">
            <td className="px-4 py-2 text-gray-700 font-medium">Mínimo</td>
            <td className="px-4 py-2 text-gray-900 font-semibold">
              {formatWeight(statistics.minimo)} kg
            </td>
          </tr>
          <tr className="border-b border-gray-200 hover:bg-gray-50">
            <td className="px-4 py-2 text-gray-700 font-medium">Máximo</td>
            <td className="px-4 py-2 text-gray-900 font-semibold">
              {formatWeight(statistics.maximo)} kg
            </td>
          </tr>
          <tr className="hover:bg-gray-50">
            <td className="px-4 py-2 text-gray-700 font-medium">Média</td>
            <td className="px-4 py-2 text-gray-900 font-semibold">
              {formatWeight(statistics.media)} kg
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};
