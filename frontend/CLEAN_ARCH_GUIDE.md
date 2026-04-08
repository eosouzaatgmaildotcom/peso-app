# Clean Architecture Implementation Guide

## Quick Reference

This guide shows how to refactor components to use the Clean Architecture pattern.

## Step-by-Step Refactoring Example

### Before (Monolithic Component)

```typescript
// ❌ OLD: Everything mixed together
function Dashboard() {
  const [weights, setWeights] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    // API call directly in component
    pesoApi.getDados().then(data => {
      setWeights(data);
      setLoading(false);
    });
  }, []);

  const handleSave = async (data: string, peso: number) => {
    // Business logic mixed with UI
    if (peso <= 0 || peso > 500) {
      alert('Invalid weight');
      return;
    }
    await pesoApi.salvarRegistro(data, peso);
    // Reload logic mixed in
    const updated = await pesoApi.getDados();
    setWeights(updated);
  };

  // Statistics calculation in component
  const stats = {
    total: weights.length,
    min: Math.min(...weights.map(w => w.peso)),
    max: Math.max(...weights.map(w => w.peso)),
  };

  return (
    <div>
      {/* Mixed concerns everywhere */}
    </div>
  );
}
```

### After (Clean Architecture)

```typescript
// ✅ NEW: Separated concerns
function Dashboard() {
  const { weights, loading, saveWeight, calculateStatistics } = 
    useWeightManagement();

  const stats = calculateStatistics();

  const handleSave = async (data: string, peso: number) => {
    try {
      await saveWeight(data, peso);
      // Hook handles reload, validation, error management
    } catch (error) {
      // Error already handled in hook
    }
  };

  return (
    <div>
      <StatisticsDisplay statistics={stats} isLoading={loading} />
      {/* Clean component, only UI logic */}
    </div>
  );
}
```

## Usage Patterns

### Pattern 1: Using useWeightManagement Hook

```typescript
import { useWeightManagement } from '../presentation/hooks/useWeightManagement';
import { StatisticsDisplay } from '../presentation/components/StatisticsDisplay';

function MyComponent() {
  // Get all weight operations from hook
  const {
    weights,
    loading,
    error,
    loadWeights,
    saveWeight,
    deleteWeight,
    importWeights,
    calculateStatistics,
    filterByDateRange,
  } = useWeightManagement();

  // Hook handles:
  // - State management (weights, loading, error)
  // - API calls to repositories
  // - Business logic execution
  // - Error handling

  return (
    <div>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <StatisticsDisplay 
        statistics={calculateStatistics()} 
        isLoading={loading}
      />
    </div>
  );
}
```

### Pattern 2: Calling Use Cases Directly

For non-React code or special cases:

```typescript
import { serviceContainer } from '../application/service-container';

// Get the use cases
const weightUseCases = serviceContainer.getWeightUseCases();

// Use directly
const weights = await weightUseCases.getWeights();
const stats = weightUseCases.calculateStatistics(weights);
```

### Pattern 3: Filtering Data

```typescript
function FilteredWeightsList() {
  const { weights, filterByDateRange } = useWeightManagement();
  
  const dateRange = {
    inicio: new Date('2024-01-01'),
    fim: new Date('2024-03-01'),
  };

  // Use case handles filtering logic
  const filtered = filterByDateRange(dateRange);

  return (
    <ul>
      {filtered.map(w => <li key={w.data}>{w.peso}kg</li>)}
    </ul>
  );
}
```

## Testing with Clean Architecture

### Testing Use Cases

```typescript
// ✅ Easy to test: no API calls, no async frameworks
import { WeightUseCases } from '../application/services/weight.usecases';

class MockWeightRepository implements IWeightRepository {
  async getAll(): Promise<Weight[]> {
    return [
      { data: '2024-01-01', peso: 80 },
      { data: '2024-01-02', peso: 80.5 },
    ];
  }
  
  async save(data: string, peso: number): Promise<Weight> {
    return { data, peso };
  }
  
  // ... other methods
}

describe('WeightUseCases', () => {
  it('should calculate correct statistics', () => {
    const repo = new MockWeightRepository();
    const useCases = new WeightUseCases(repo);
    
    const weights = await repo.getAll();
    const stats = useCases.calculateStatistics(weights);
    
    expect(stats.minimo).toBe(80);
    expect(stats.maximo).toBe(80.5);
    expect(stats.total).toBe(2);
  });
});
```

### Testing Components

```typescript
// ✅ Components only test UI, logic is in hooks
import { render, screen } from '@testing-library/react';
import { StatisticsDisplay } from '../presentation/components/StatisticsDisplay';

describe('StatisticsDisplay', () => {
  it('should display statistics', () => {
    const stats = {
      total: 10,
      minimo: 80,
      maximo: 85,
      media: 82.5,
    };

    render(<StatisticsDisplay statistics={stats} />);
    
    expect(screen.getByText('10 registros')).toBeInTheDocument();
    expect(screen.getByText('80,0 kg')).toBeInTheDocument();
  });
});
```

### Testing Hooks

```typescript
// ✅ Test hooks with mock repositories
import { useWeightManagement } from '../presentation/hooks/useWeightManagement';
import { renderHook, act } from '@testing-library/react';

describe('useWeightManagement', () => {
  it('should save weight and reload', async () => {
    const { result } = renderHook(() => useWeightManagement());

    act(() => {
      result.current.saveWeight('2024-01-01', 82);
    });

    await waitFor(() => {
      expect(result.current.weights.length).toBeGreaterThan(0);
    });
  });
});
```

## Dependency Injection Setup

### Default Setup (Production)

```typescript
// src/application/service-container.ts
class ServiceContainer {
  getWeightRepository(): IWeightRepository {
    return new WeightRepository(); // Real API calls
  }
}
```

### Test Setup

```typescript
// src/application/service-container.test.ts
class ServiceContainer {
  getWeightRepository(): IWeightRepository {
    return new MockWeightRepository(); // No API calls
  }
}
```

## Migration Checklist

- [ ] Create domain models (`src/domain/models.ts`)
- [ ] Create repository interfaces (`src/domain/repositories.ts`)
- [ ] Create use cases (`src/application/services/`)
- [ ] Create repository implementations (`src/infrastructure/repositories/`)
- [ ] Create custom hooks (`src/presentation/hooks/`)
- [ ] Create presentation components (`src/presentation/components/`)
- [ ] Update App.tsx to use new hooks
- [ ] Update WeightForm component
- [ ] Update Grafico component
- [ ] Remove old API calls from components
- [ ] Add tests for use cases
- [ ] Add tests for components with hooks

## Key Takeaways

1. **Divide by concern**: Domain → Application → Infrastructure → Presentation
2. **Use dependencies**: Components → Hooks → Use Cases → Repositories
3. **Test in isolation**: Mock repositories for use case tests
4. **Reuse logic**: Hooks and services can be used anywhere
5. **Extend easily**: Add new features following the same pattern

## Questions?

Refer to `CLEAN_ARCHITECTURE.md` for detailed explanations of SOLID principles.
