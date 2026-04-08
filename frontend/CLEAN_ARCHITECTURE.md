# Clean Architecture & SOLID Principles Implementation

## Overview

This project implements Clean Architecture and SOLID principles to create a maintainable, testable, and scalable application.

## Architecture Layers

### 1. Domain Layer (`src/domain/`)
**Purpose**: Core business logic and rules, completely independent of frameworks.

**Files**:
- `models.ts` - Pure TypeScript interfaces/types (Weight, User, DateRange, etc.)
- `repositories.ts` - Abstract repository interfaces (contracts, not implementations)

**SOLID Principles Applied**:
- **Single Responsibility**: Each entity has one reason to change
- **Interface Segregation**: Repositories expose only needed operations

### 2. Application Layer (`src/application/`)
**Purpose**: Use cases and business logic orchestration.

**Structure**:
- `services/` - Use case classes (e.g., `WeightUseCases`)
- `service-container.ts` - Dependency injection container

**Key Classes**:
- `WeightUseCases` - Orchestrates weight operations, validates business rules
  - `getWeights()` - Retrieve weights with optional date filtering
  - `saveWeight()` - Save/update with validation
  - `deleteWeight()` - Remove weight records
  - `importCSV()` - Bulk import from CSV
  - `calculateStatistics()` - Compute min/max/avg
  - `filterByDateRange()` - Client-side filtering

**SOLID Principles Applied**:
- **Dependency Inversion**: Uses `IWeightRepository` interface, not concrete implementation
- **Single Responsibility**: Each use case class handles one domain concern
- **Open/Closed**: Business logic is separate from implementation details

### 3. Infrastructure Layer (`src/infrastructure/`)
**Purpose**: External integrations and concrete implementations.

**Files**:
- `repositories/weight.repository.ts` - Implements `IWeightRepository`
  - Wraps API calls from `pesoApi`
  - Hides implementation details from application layer

**SOLID Principles Applied**:
- **Dependency Inversion**: Implements domain interfaces
- **Liskov Substitution**: Can be swapped for other repository implementations
- **Single Responsibility**: Only handles data persistence

### 4. Presentation Layer (`src/presentation/`)
**Purpose**: UI components and user interaction.

**Structure**:
- `pages/` - Page components
- `components/` - Reusable UI components
- `hooks/` - Custom React hooks (business logic hooks)
- `contexts/` - React contexts (auth, state)

**Custom Hooks**:
- `useWeightManagement.ts` - Provides weight business logic to components
  - Manages loading/error states
  - Delegates to application layer
  - Provides clean API to components

**SOLID Principles Applied**:
- **Single Responsibility**: Components only handle UI, hooks handle logic
- **Dependency Inversion**: Components depend on hooks, hooks depend on services
- **Interface Segregation**: Components only receive needed props

---

## SOLID Principles Implementation

### Single Responsibility Principle (SRP)
Each class/component has **one reason to change**:

```typescript
// ✅ GOOD: WeightUseCases only handles weight business logic
class WeightUseCases {
  saveWeight(data: string, peso: number): Promise<Weight> { }
  calculateStatistics(weights: Weight[]): WeightStatistics { }
}

// ✅ GOOD: WeightRepository only handles data access
class WeightRepository implements IWeightRepository {
  save(data: string, peso: number): Promise<Weight> { }
}

// ✅ GOOD: useWeightManagement only provides weight logic to components
function useWeightManagement() { }

// ❌ BAD: Would mix business logic, API calls, and UI state
// function Dashboard() {
//   const [data, setData] = useState();
//   const api = new WeightApi();
//   const stats = calculateStats();
//   // ... everything here
// }
```

### Open/Closed Principle (OCP)
**Open for extension, closed for modification**:

```typescript
// ✅ GOOD: Can add new repositories without changing use cases
interface IWeightRepository {
  getAll(): Promise<Weight[]>;
  save(): Promise<Weight>;
}

class WeightRepository implements IWeightRepository { } // HTTP API
class MockWeightRepository implements IWeightRepository { } // Testing

// No need to modify WeightUseCases when adding new implementation
```

### Liskov Substitution Principle (LSP)
**Subtypes should be substitutable**:

```typescript
// ✅ GOOD: Any IWeightRepository implementation can be used
class WeightUseCases {
  constructor(private repository: IWeightRepository) { }
  // Works with WeightRepository, MockRepository, etc.
}

// Setup in service container:
getWeightRepository(): IWeightRepository {
  return new WeightRepository(); // Can swap easily
}
```

### Interface Segregation Principle (ISP)
**Many specific interfaces better than one general interface**:

```typescript
// ✅ GOOD: Specific interfaces for specific concerns
interface IWeightRepository {
  getAll(): Promise<Weight[]>;
  save(): Promise<Weight>;
}

interface IAuthRepository {
  saveAuthToken(): void;
  getAuthToken(): string | null;
}

// ❌ BAD: Would mix unrelated operations
// interface IRepository {
//   getWeights();
//   saveWeight();
//   saveAuthToken();
//   getAuthToken();
//   ... everything
// }
```

### Dependency Inversion Principle (DIP)
**Depend on abstractions, not concretions**:

```typescript
// ✅ GOOD: WeightUseCases depends on interface
class WeightUseCases {
  constructor(private weightRepository: IWeightRepository) { }
}

// ✅ GOOD: Service container handles concrete creation
class ServiceContainer {
  getWeightUseCases(): WeightUseCases {
    const repository = new WeightRepository(); // Concrete, but isolated
    return new WeightUseCases(repository);
  }
}

// ❌ BAD: Would create tight coupling
// class WeightUseCases {
//   constructor() {
//     this.repository = new WeightRepository();
//   }
// }
```

---

## Data Flow

### Creating/Updating Weight

```
Component
    ↓
useWeightManagement Hook
    ↓
WeightUseCases (validates: peso, date)
    ↓
IWeightRepository (interface)
    ↓
WeightRepository (implementation)
    ↓
pesoApi.salvarRegistro()
    ↓
Backend API
    ↓
Database
```

### Retrieving Statistics

```
Component (calls calculateStatistics from hook)
    ↓
useWeightManagement Hook
    ↓
WeightUseCases.calculateStatistics()
    ↓
Computes min/max/avg from Weight[]
    ↓
Returns WeightStatistics
    ↓
Component renders stats
```

---

## Testing Benefits

With this architecture, testing is much easier:

```typescript
// ✅ Easy to test: MockRepository for WeightUseCases
class MockWeightRepository implements IWeightRepository {
  async getAll(): Promise<Weight[]> {
    return [{ data: '2024-01-01', peso: 80 }];
  }
}

const useCases = new WeightUseCases(new MockWeightRepository());
const stats = useCases.calculateStatistics([...]);
// No API calls, no async delays
```

---

## Benefits

1. **Maintainability**: Clear separation of concerns
2. **Testability**: Mock implementations for testing
3. **Scalability**: Easy to add new features
4. **Flexibility**: Swap implementations without changing code
5. **Reusability**: Services can be used in different contexts
6. **Debugging**: Clear responsibility chain
7. **Independence**: Business logic independent of frameworks

---

## Migration Path

The old monolithic App.tsx structure is being gradually refactored:

1. ✅ Domain layer created (models, repositories)
2. ✅ Application layer created (use cases, service container)
3. ✅ Infrastructure layer created (repository implementations)
4. ✅ Presentation hooks created (useWeightManagement)
5. ⏳ Next: Refactor components to use hooks instead of direct API calls
6. ⏳ Next: Create more specific components (WeightForm, Statistics as isolated components)
7. ⏳ Next: Add more use cases (AuthUseCases, etc.)

---

## Adding New Features

To add a new feature following this architecture:

1. **Define domain models** in `src/domain/models.ts`
2. **Create repository interface** in `src/domain/repositories.ts`
3. **Implement use case** in `src/application/services/`
4. **Create repository implementation** in `src/infrastructure/repositories/`
5. **Add to service container** in `src/application/service-container.ts`
6. **Create custom hook** in `src/presentation/hooks/`
7. **Use hook in components** in `src/presentation/components/`

---

## Current Structure

```
src/
├── domain/                          # Business entities & interfaces
│   ├── models.ts                    # Domain entities (Weight, User, etc.)
│   └── repositories.ts              # Repository contracts
│
├── application/                     # Business logic layer
│   ├── services/
│   │   └── weight.usecases.ts       # Weight use cases
│   └── service-container.ts         # DI container
│
├── infrastructure/                  # External integrations
│   └── repositories/
│       └── weight.repository.ts     # Repository implementation
│
├── presentation/                    # UI layer
│   ├── components/                  # React components
│   ├── pages/                       # Page components
│   ├── hooks/
│   │   └── useWeightManagement.ts   # Custom business logic hook
│   └── contexts/                    # React contexts
│
├── services/                        # Legacy API layer (to be wrapped)
│   └── pesoApi.ts
│
└── App.tsx                          # Entry point
```

---

## Next Steps

1. Refactor existing components to use `useWeightManagement` hook
2. Create more custom hooks (useStatistics, useChartData, etc.)
3. Add AuthUseCases and AuthRepository
4. Extract statistics calculation to separate service
5. Add comprehensive tests using mock repositories
6. Document API contracts
