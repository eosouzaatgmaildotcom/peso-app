import { WeightUseCases } from '../weight.usecases';
import { Weight, WeightStatistics, DateRange } from '../../domain/models';
import { IWeightRepository } from '../../domain/repositories';

// Mock repository
class MockWeightRepository implements IWeightRepository {
  private weights: Weight[] = [
    { data: '2024-01-01', peso: 80 },
    { data: '2024-01-02', peso: 79.5 },
    { data: '2024-01-03', peso: 80.5 },
  ];

  async getAll(dateRange?: DateRange): Promise<Weight[]> {
    return this.weights;
  }

  async getByDate(data: string): Promise<Weight | null> {
    return this.weights.find((w) => w.data === data) || null;
  }

  async save(data: string, peso: number): Promise<Weight> {
    const existing = this.weights.find((w) => w.data === data);
    if (existing) {
      existing.peso = peso;
      return existing;
    }
    const newWeight: Weight = { data, peso };
    this.weights.push(newWeight);
    return newWeight;
  }

  async delete(data: string): Promise<void> {
    this.weights = this.weights.filter((w) => w.data !== data);
  }

  async importFromCSV(file: File): Promise<any> {
    return { success: true, count: 0 };
  }
}

describe('WeightUseCases', () => {
  let useCases: WeightUseCases;
  let repository: MockWeightRepository;

  beforeEach(() => {
    repository = new MockWeightRepository();
    useCases = new WeightUseCases(repository);
  });

  describe('saveWeight', () => {
    test('saves weight with valid data and peso', async () => {
      const result = await useCases.saveWeight('2024-01-04', 81);
      expect(result.data).toBe('2024-01-04');
      expect(result.peso).toBe(81);
    });

    test('throws error for invalid peso (zero)', async () => {
      await expect(useCases.saveWeight('2024-01-04', 0)).rejects.toThrow();
    });

    test('throws error for invalid peso (negative)', async () => {
      await expect(useCases.saveWeight('2024-01-04', -10)).rejects.toThrow();
    });

    test('throws error for peso exceeding 500kg', async () => {
      await expect(useCases.saveWeight('2024-01-04', 501)).rejects.toThrow();
    });

    test('throws error for invalid date format', async () => {
      await expect(useCases.saveWeight('01/01/2024', 80)).rejects.toThrow();
    });

    test('accepts peso at minimum boundary (0.1)', async () => {
      const result = await useCases.saveWeight('2024-01-04', 0.1);
      expect(result.peso).toBe(0.1);
    });

    test('accepts peso at maximum boundary (500)', async () => {
      const result = await useCases.saveWeight('2024-01-04', 500);
      expect(result.peso).toBe(500);
    });

    test('updates existing weight record', async () => {
      await useCases.saveWeight('2024-01-01', 82);
      const weights = await useCases.getWeights();
      const updated = weights.find((w) => w.data === '2024-01-01');
      expect(updated?.peso).toBe(82);
    });
  });

  describe('deleteWeight', () => {
    test('deletes weight by date', async () => {
      await useCases.deleteWeight('2024-01-01');
      const weight = await useCases.getWeightByDate('2024-01-01');
      expect(weight).toBeNull();
    });

    test('throws error for invalid date format on delete', async () => {
      await expect(useCases.deleteWeight('01/01/2024')).rejects.toThrow();
    });
  });

  describe('calculateStatistics', () => {
    test('calculates statistics correctly', async () => {
      const weights = await useCases.getWeights();
      const stats = useCases.calculateStatistics(weights);

      expect(stats.total).toBe(3);
      expect(stats.minimo).toBe(79.5);
      expect(stats.maximo).toBe(80.5);
      expect(stats.media).toBeCloseTo(80, 1);
    });

    test('returns zero statistics for empty list', () => {
      const stats = useCases.calculateStatistics([]);
      expect(stats.total).toBe(0);
      expect(stats.minimo).toBe(0);
      expect(stats.maximo).toBe(0);
      expect(stats.media).toBe(0);
    });

    test('calculates single weight statistics', () => {
      const weights: Weight[] = [{ data: '2024-01-01', peso: 75 }];
      const stats = useCases.calculateStatistics(weights);

      expect(stats.total).toBe(1);
      expect(stats.minimo).toBe(75);
      expect(stats.maximo).toBe(75);
      expect(stats.media).toBe(75);
    });
  });

  describe('filterByDateRange', () => {
    test('filters weights within date range', () => {
      const weights: Weight[] = [
        { data: '2024-01-01', peso: 80 },
        { data: '2024-01-02', peso: 79.5 },
        { data: '2024-01-03', peso: 80.5 },
      ];

      const dateRange: DateRange = {
        inicio: new Date('2024-01-01'),
        fim: new Date('2024-01-02'),
      };

      const filtered = useCases.filterByDateRange(weights, dateRange);

      expect(filtered.length).toBe(2);
      expect(filtered[0].data).toBe('2024-01-01');
      expect(filtered[1].data).toBe('2024-01-02');
    });

    test('returns empty array for non-matching date range', () => {
      const weights: Weight[] = [
        { data: '2024-01-01', peso: 80 },
      ];

      const dateRange: DateRange = {
        inicio: new Date('2024-02-01'),
        fim: new Date('2024-02-28'),
      };

      const filtered = useCases.filterByDateRange(weights, dateRange);
      expect(filtered.length).toBe(0);
    });

    test('sorts weights by date', () => {
      const weights: Weight[] = [
        { data: '2024-01-03', peso: 80.5 },
        { data: '2024-01-01', peso: 80 },
        { data: '2024-01-02', peso: 79.5 },
      ];

      const dateRange: DateRange = {
        inicio: new Date('2024-01-01'),
        fim: new Date('2024-01-31'),
      };

      const filtered = useCases.filterByDateRange(weights, dateRange);

      expect(filtered[0].data).toBe('2024-01-01');
      expect(filtered[1].data).toBe('2024-01-02');
      expect(filtered[2].data).toBe('2024-01-03');
    });
  });

  describe('getWeights', () => {
    test('retrieves all weights', async () => {
      const weights = await useCases.getWeights();
      expect(weights.length).toBe(3);
    });
  });

  describe('getWeightByDate', () => {
    test('retrieves weight by specific date', async () => {
      const weight = await useCases.getWeightByDate('2024-01-01');
      expect(weight?.peso).toBe(80);
    });

    test('returns null for non-existent date', async () => {
      const weight = await useCases.getWeightByDate('2025-01-01');
      expect(weight).toBeNull();
    });
  });
});
