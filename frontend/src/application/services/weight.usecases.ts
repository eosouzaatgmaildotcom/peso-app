/**
 * Weight Use Cases - Business logic for weight management
 * Application Layer: orchestrates domain logic and repositories
 * Follows Single Responsibility: only handles weight-related operations
 */

import { Weight, WeightStatistics, DateRange, CSVImportResult } from '../domain/models';
import { IWeightRepository } from '../domain/repositories';

export class WeightUseCases {
  constructor(private weightRepository: IWeightRepository) {}

  /**
   * Get all weights within a date range
   */
  async getWeights(dateRange?: DateRange): Promise<Weight[]> {
    try {
      return await this.weightRepository.getAll(dateRange);
    } catch (error) {
      console.error('Error fetching weights:', error);
      throw new Error('Falha ao carregar pesos');
    }
  }

  /**
   * Get a specific weight by date
   */
  async getWeightByDate(data: string): Promise<Weight | null> {
    return await this.weightRepository.getByDate(data);
  }

  /**
   * Save or update a weight record
   */
  async saveWeight(data: string, peso: number): Promise<Weight> {
    this.validateWeight(peso);
    this.validateDate(data);

    try {
      return await this.weightRepository.save(data, peso);
    } catch (error) {
      console.error('Error saving weight:', error);
      throw new Error('Falha ao salvar peso');
    }
  }

  /**
   * Delete a weight record
   */
  async deleteWeight(data: string): Promise<void> {
    this.validateDate(data);

    try {
      await this.weightRepository.delete(data);
    } catch (error) {
      console.error('Error deleting weight:', error);
      throw new Error('Falha ao deletar peso');
    }
  }

  /**
   * Import weights from CSV file
   */
  async importCSV(file: File): Promise<CSVImportResult> {
    try {
      return await this.weightRepository.importFromCSV(file);
    } catch (error) {
      console.error('Error importing CSV:', error);
      throw new Error('Falha ao importar CSV');
    }
  }

  /**
   * Calculate statistics for a list of weights
   */
  calculateStatistics(weights: Weight[]): WeightStatistics {
    if (weights.length === 0) {
      return { total: 0, minimo: 0, maximo: 0, media: 0 };
    }

    const pesos = weights.map((w) => w.peso);
    const minimo = Math.min(...pesos);
    const maximo = Math.max(...pesos);
    const media = pesos.reduce((sum, p) => sum + p, 0) / pesos.length;

    return {
      total: weights.length,
      minimo,
      maximo,
      media,
    };
  }

  /**
   * Filter weights by date range
   */
  filterByDateRange(weights: Weight[], dateRange: DateRange): Weight[] {
    const startDate = dateRange.inicio.toISOString().split('T')[0];
    const endDate = dateRange.fim.toISOString().split('T')[0];

    return weights
      .filter((w) => w.data >= startDate && w.data <= endDate)
      .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());
  }

  /**
   * Business Rule: Validate weight is within acceptable range
   */
  private validateWeight(peso: number): void {
    if (peso <= 0 || peso > 500) {
      throw new Error('Peso deve estar entre 0 e 500 kg');
    }
  }

  /**
   * Business Rule: Validate date format
   */
  private validateDate(data: string): void {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(data)) {
      throw new Error('Data deve estar no formato YYYY-MM-DD');
    }
  }
}
