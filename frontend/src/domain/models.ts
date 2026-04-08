/**
 * Domain Models - Pure business entities with no framework dependencies
 * Represents the core business logic
 */

export interface Weight {
  data: string; // YYYY-MM-DD format
  peso: number; // in kg
  dataCriacao?: string;
  dataAtualizacao?: string | null;
}

export interface WeightStatistics {
  total: number;
  minimo: number;
  maximo: number;
  media: number;
}

export interface DateRange {
  inicio: Date;
  fim: Date;
}

export type CurveFittingType = 'nenhum' | 'linear' | 'quadratica' | 'cubica';

export interface GraphData extends Weight {
  dataFormatada: string;
  tendencia?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  picture: string;
}

export interface AuthToken {
  token: string;
  user: User;
}

export interface CSVImportResult {
  importados: number;
  erros: string[];
}
