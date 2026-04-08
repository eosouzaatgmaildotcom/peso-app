/**
 * useWeightManagement Hook - Business Logic Hook
 * Presentation Layer: custom hook that uses application services
 * Decouples component from service implementations
 */

import { useState, useCallback } from 'react';
import { Weight, WeightStatistics, DateRange } from '../../domain/models';
import { serviceContainer } from '../../application/service-container';

export const useWeightManagement = () => {
  const [weights, setWeights] = useState<Weight[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const weightUseCases = serviceContainer.getWeightUseCases();

  /**
   * Load weights for a date range
   */
  const loadWeights = useCallback(async (dateRange?: DateRange) => {
    setLoading(true);
    setError('');
    try {
      const data = await weightUseCases.getWeights(dateRange);
      setWeights(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [weightUseCases]);

  /**
   * Save a weight record
   */
  const saveWeight = useCallback(
    async (data: string, peso: number) => {
      setError('');
      try {
        await weightUseCases.saveWeight(data, peso);
        await loadWeights();
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erro ao salvar';
        setError(message);
        throw err;
      }
    },
    [weightUseCases, loadWeights]
  );

  /**
   * Delete a weight record
   */
  const deleteWeight = useCallback(
    async (data: string) => {
      setError('');
      try {
        await weightUseCases.deleteWeight(data);
        await loadWeights();
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erro ao deletar';
        setError(message);
        throw err;
      }
    },
    [weightUseCases, loadWeights]
  );

  /**
   * Import weights from CSV
   */
  const importWeights = useCallback(
    async (file: File) => {
      setError('');
      try {
        const result = await weightUseCases.importCSV(file);
        await loadWeights();
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erro ao importar';
        setError(message);
        throw err;
      }
    },
    [weightUseCases, loadWeights]
  );

  /**
   * Calculate statistics for current weights
   */
  const calculateStatistics = useCallback((): WeightStatistics => {
    return weightUseCases.calculateStatistics(weights);
  }, [weightUseCases, weights]);

  /**
   * Filter weights by date range
   */
  const filterByDateRange = useCallback(
    (dateRange: DateRange): Weight[] => {
      return weightUseCases.filterByDateRange(weights, dateRange);
    },
    [weightUseCases, weights]
  );

  return {
    weights,
    loading,
    error,
    loadWeights,
    saveWeight,
    deleteWeight,
    importWeights,
    calculateStatistics,
    filterByDateRange,
  };
};
