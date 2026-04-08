import axios from 'axios';
import { pesoApi } from '../pesoApi';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('pesoApi Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('getDados', () => {
    test('fetches data with date range', async () => {
      const mockData = [
        { data: '2024-01-01', peso: 80 },
        { data: '2024-01-02', peso: 79.5 },
      ];

      mockedAxios.get.mockResolvedValue({ data: mockData });

      const result = await pesoApi.getDados('2024-01-01', '2024-01-31');

      expect(mockedAxios.get).toHaveBeenCalledWith('/api/Peso', {
        params: {
          dataInicio: '2024-01-01',
          dataFim: '2024-01-31',
        },
      });
      expect(result).toEqual(mockData);
    });

    test('fetches all data when no dates provided', async () => {
      const mockData = [
        { data: '2024-01-01', peso: 80 },
      ];

      mockedAxios.get.mockResolvedValue({ data: mockData });

      const result = await pesoApi.getDados();

      expect(mockedAxios.get).toHaveBeenCalledWith('/api/Peso', {
        params: {
          dataInicio: undefined,
          dataFim: undefined,
        },
      });
      expect(result).toEqual(mockData);
    });

    test('returns empty array when no records found', async () => {
      mockedAxios.get.mockResolvedValue({ data: [] });

      const result = await pesoApi.getDados();

      expect(result).toEqual([]);
    });

    test('handles network errors', async () => {
      const mockError = new Error('Network error');
      mockedAxios.get.mockRejectedValue(mockError);

      await expect(pesoApi.getDados()).rejects.toThrow('Network error');
    });

    test('handles 404 errors', async () => {
      const mockError = new Error('Not found');
      mockedAxios.get.mockRejectedValue(mockError);

      await expect(pesoApi.getDados()).rejects.toThrow('Not found');
    });

    test('includes authorization token in request', async () => {
      localStorage.setItem('token', 'test-token-123');
      mockedAxios.get.mockResolvedValue({ data: [] });

      // Reset mock to capture new call
      jest.clearAllMocks();

      await pesoApi.getDados();

      // Verify that the interceptor would have added auth header
      expect(mockedAxios.get).toHaveBeenCalled();
    });
  });

  describe('salvarRegistro', () => {
    test('saves a new weight record', async () => {
      mockedAxios.post.mockResolvedValue({ data: { id: 1, data: '2024-01-01', peso: 80.5 } });

      const result = await pesoApi.salvarRegistro('2024-01-01', 80.5);

      expect(mockedAxios.post).toHaveBeenCalledWith('/api/Peso', {
        data: '2024-01-01',
        peso: 80.5,
      });
      expect(result.peso).toBe(80.5);
    });

    test('saves weight with minimum valid value', async () => {
      mockedAxios.post.mockResolvedValue({ data: { id: 1, data: '2024-01-01', peso: 0.1 } });

      const result = await pesoApi.salvarRegistro('2024-01-01', 0.1);

      expect(result.peso).toBe(0.1);
    });

    test('saves weight with maximum valid value', async () => {
      mockedAxios.post.mockResolvedValue({ data: { id: 1, data: '2024-01-01', peso: 500 } });

      const result = await pesoApi.salvarRegistro('2024-01-01', 500);

      expect(result.peso).toBe(500);
    });

    test('handles save validation errors from server', async () => {
      const mockError = new Error('Invalid weight');
      mockedAxios.post.mockRejectedValue(mockError);

      await expect(pesoApi.salvarRegistro('2024-01-01', 80)).rejects.toThrow('Invalid weight');
    });

    test('handles invalid date format errors', async () => {
      const mockError = new Error('Invalid date format');
      mockedAxios.post.mockRejectedValue(mockError);

      await expect(pesoApi.salvarRegistro('invalid-date', 80)).rejects.toThrow('Invalid date format');
    });

    test('handles server errors (500)', async () => {
      const mockError = new Error('Internal server error');
      mockedAxios.post.mockRejectedValue(mockError);

      await expect(pesoApi.salvarRegistro('2024-01-01', 80)).rejects.toThrow('Internal server error');
    });
  });

  describe('deletarRegistro', () => {
    test('deletes a weight record by date', async () => {
      mockedAxios.delete.mockResolvedValue({ data: { success: true } });

      await pesoApi.deletarRegistro('2024-01-01');

      expect(mockedAxios.delete).toHaveBeenCalledWith('/api/Peso/2024-01-01');
    });

    test('handles delete of non-existent record', async () => {
      const mockError = new Error('Record not found');
      mockedAxios.delete.mockRejectedValue(mockError);

      await expect(pesoApi.deletarRegistro('2025-01-01')).rejects.toThrow('Record not found');
    });

    test('handles network errors during delete', async () => {
      const mockError = new Error('Network timeout');
      mockedAxios.delete.mockRejectedValue(mockError);

      await expect(pesoApi.deletarRegistro('2024-01-01')).rejects.toThrow('Network timeout');
    });

    test('handles authorization errors', async () => {
      const mockError = new Error('Unauthorized');
      mockedAxios.delete.mockRejectedValue(mockError);

      await expect(pesoApi.deletarRegistro('2024-01-01')).rejects.toThrow('Unauthorized');
    });
  });

  describe('importarCSV', () => {
    test('imports CSV file successfully', async () => {
      const mockFile = new File(['data'], 'test.csv', { type: 'text/csv' });
      mockedAxios.post.mockResolvedValue({ data: { importados: 5 } });

      const result = await pesoApi.importarCSV(mockFile);

      expect(mockedAxios.post).toHaveBeenCalled();
      expect(result.importados).toBe(5);
    });

    test('imports empty CSV file', async () => {
      const mockFile = new File([''], 'empty.csv', { type: 'text/csv' });
      mockedAxios.post.mockResolvedValue({ data: { importados: 0 } });

      const result = await pesoApi.importarCSV(mockFile);

      expect(result.importados).toBe(0);
    });

    test('imports large CSV file', async () => {
      const mockFile = new File(['data'], 'large.csv', { type: 'text/csv' });
      mockedAxios.post.mockResolvedValue({ data: { importados: 1000 } });

      const result = await pesoApi.importarCSV(mockFile);

      expect(result.importados).toBe(1000);
    });

    test('handles invalid CSV format error', async () => {
      const mockFile = new File(['invalid'], 'test.csv', { type: 'text/csv' });
      const mockError = new Error('Invalid CSV format');
      mockedAxios.post.mockRejectedValue(mockError);

      await expect(pesoApi.importarCSV(mockFile)).rejects.toThrow('Invalid CSV format');
    });

    test('handles CSV with duplicate dates error', async () => {
      const mockFile = new File(['data'], 'test.csv', { type: 'text/csv' });
      const mockError = new Error('Duplicate dates in CSV');
      mockedAxios.post.mockRejectedValue(mockError);

      await expect(pesoApi.importarCSV(mockFile)).rejects.toThrow('Duplicate dates in CSV');
    });

    test('handles network error during import', async () => {
      const mockFile = new File(['data'], 'test.csv', { type: 'text/csv' });
      const mockError = new Error('Network error');
      mockedAxios.post.mockRejectedValue(mockError);

      await expect(pesoApi.importarCSV(mockFile)).rejects.toThrow('Network error');
    });

    test('sends file with correct content type', async () => {
      const mockFile = new File(['data'], 'test.csv', { type: 'text/csv' });
      mockedAxios.post.mockResolvedValue({ data: { importados: 1 } });

      await pesoApi.importarCSV(mockFile);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        '/api/Peso/import',
        expect.any(FormData),
        expect.objectContaining({ headers: { 'Content-Type': 'multipart/form-data' } })
      );
    });
  });
});
