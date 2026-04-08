/**
 * Service Factory - Dependency Injection Container
 * Application-level: creates and provides service instances
 * Follows Dependency Inversion Principle
 */

import { WeightUseCases } from '../services/weight.usecases';
import { IWeightRepository } from '../../domain/repositories';
import { WeightRepository } from '../../infrastructure/repositories/weight.repository';

/**
 * Singleton instance of the dependency container
 */
class ServiceContainer {
  private weightRepository: IWeightRepository | null = null;
  private weightUseCases: WeightUseCases | null = null;

  /**
   * Get or create WeightRepository instance
   */
  getWeightRepository(): IWeightRepository {
    if (!this.weightRepository) {
      this.weightRepository = new WeightRepository();
    }
    return this.weightRepository;
  }

  /**
   * Get or create WeightUseCases instance
   */
  getWeightUseCases(): WeightUseCases {
    if (!this.weightUseCases) {
      const repository = this.getWeightRepository();
      this.weightUseCases = new WeightUseCases(repository);
    }
    return this.weightUseCases;
  }

  /**
   * Reset container (useful for testing)
   */
  reset(): void {
    this.weightRepository = null;
    this.weightUseCases = null;
  }
}

// Export singleton instance
export const serviceContainer = new ServiceContainer();
