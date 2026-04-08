/**
 * Weight Repository Implementation
 * Infrastructure Layer: implements domain repository interface
 * Concrete implementation using the API
 */

import { Weight, CSVImportResult, DateRange } from '../../domain/models';
import { IWeightRepository } from '../../domain/repositories';
import { pesoApi } from '../../services/pesoApi';

export class WeightRepository implements IWeightRepository {
  async getAll(dateRange?: DateRange): Promise<Weight[]> {
    const startDate = dateRange?.inicio.toISOString().split('T')[0];
    const endDate = dateRange?.fim.toISOString().split('T')[0];

    return await pesoApi.getDados(startDate, endDate);
  }

  async getByDate(data: string): Promise<Weight | null> {
    try {
      return await pesoApi.getByData(data);
    } catch {
      return null;
    }
  }

  async save(data: string, peso: number): Promise<Weight> {
    return await pesoApi.salvarRegistro(data, peso);
  }

  async delete(data: string): Promise<void> {
    await pesoApi.deletarRegistro(data);
  }

  async importFromCSV(file: File): Promise<CSVImportResult> {
    return await pesoApi.importarCSV(file);
  }
}
