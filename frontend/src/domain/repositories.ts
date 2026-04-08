/**
 * Repository Interfaces - Abstract data access layer
 * Follows Interface Segregation Principle - clients depend on specific interfaces
 */

import { Weight, CSVImportResult, DateRange } from './models';

/**
 * WeightRepository - handles all weight data persistence operations
 * Single Responsibility: only manages weight data access
 */
export interface IWeightRepository {
  getAll(dateRange?: DateRange): Promise<Weight[]>;
  getByDate(data: string): Promise<Weight | null>;
  save(data: string, peso: number): Promise<Weight>;
  delete(data: string): Promise<void>;
  importFromCSV(file: File): Promise<CSVImportResult>;
}

/**
 * AuthRepository - handles authentication data
 */
export interface IAuthRepository {
  saveAuthToken(token: string): void;
  getAuthToken(): string | null;
  clearAuthToken(): void;
}

/**
 * StorageRepository - handles persistent client-side storage
 */
export interface IStorageRepository {
  setItem(key: string, value: string): void;
  getItem(key: string): string | null;
  removeItem(key: string): void;
  clear(): void;
}
