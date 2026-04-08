import axios, { AxiosInstance } from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface PesoRegistro {
  id?: number;
  data: string; // YYYY-MM-DD format
  peso: number;
}

export interface PesoResponse {
  id: number;
  data: string;
  peso: number;
}

export const pesoApi = {
  // Get all records or filtered by date range
  getDados: async (dataInicio?: string, dataFim?: string): Promise<PesoResponse[]> => {
    const params = new URLSearchParams();
    if (dataInicio) params.append('dataInicio', dataInicio);
    if (dataFim) params.append('dataFim', dataFim);
    
    const response = await api.get<PesoResponse[]>('/pesos', { params });
    return response.data;
  },

  // Get single record by date
  getByData: async (data: string): Promise<PesoResponse | null> => {
    try {
      const response = await api.get<PesoResponse>(`/pesos/${data}`);
      return response.data;
    } catch (error) {
      return null;
    }
  },

  // Create or update record
  salvarRegistro: async (data: string, peso: number): Promise<PesoResponse> => {
    const response = await api.post<PesoResponse>('/pesos', {
      data,
      peso,
    });
    return response.data;
  },

  // Delete record
  deletarRegistro: async (data: string): Promise<void> => {
    await api.delete(`/pesos/${data}`);
  },

  // Import CSV
  importarCSV: async (file: File): Promise<{ importados: number }> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post<{ importados: number }>('/pesos/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
};

export default api;
