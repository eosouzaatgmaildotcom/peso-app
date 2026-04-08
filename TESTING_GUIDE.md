# Unit Testing Guide

This document covers how to run, write, and maintain unit tests for the Peso App.

## Project Structure

```
frontend/
├── src/
│   ├── components/__tests__/        # Component tests
│   ├── services/__tests__/          # Service tests
│   ├── contexts/__tests__/          # Context tests
│   ├── test-utils.tsx              # Test utilities and mocks
│   └── setupTests.ts               # Jest configuration
├── jest.config.js                   # Jest configuration
└── package.json                     # Test scripts

backend/
├── PesoAPI/                         # Main project
├── PesoAPI.Tests/
│   ├── Controllers/                 # Controller tests
│   ├── Services/                    # Service tests
│   ├── Repositories/                # Repository tests
│   ├── Fixtures/                    # Test data builders
│   └── PesoAPI.Tests.csproj
└── global.json
```

## Frontend Testing (React + TypeScript)

### Setup

```bash
cd frontend
npm install
```

### Running Tests

```bash
# Run tests in watch mode
npm test

# Run tests with coverage report
npm run test:coverage

# Run tests in CI mode (non-interactive)
npm run test:ci
```

### Test Files

#### 1. Component Tests (`src/components/__tests__/`)

**Grafico.test.tsx** - Tests for the graph/chart component
- Rendering chart with data
- Empty state handling
- Different trend line types (Linear, Quadratic, Cubic, ARIMA, Prophet)
- Click interactions

**WeightForm.test.tsx** - Tests for the weight input form
- Form field rendering
- Button states and interactions
- Validation
- Loading state

#### 2. Service Tests (`src/services/__tests__/`)

**pesoApi.test.ts** - Tests for API service
- API calls with mocked axios
- Error handling
- Data transformation
- Network failures

#### 3. Context Tests (`src/contexts/__tests__/`)

**AuthContext.test.tsx** - Tests for authentication
- Login/logout flow
- localStorage persistence
- User state management

### Writing New Tests

Use the test utilities in `test-utils.tsx` for consistency:

```typescript
import { render, screen, fireEvent } from 'src/test-utils';

describe('MyComponent', () => {
  test('renders correctly', () => {
    render(<MyComponent />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
```

### Test Coverage

Current coverage targets:
- **Branches**: 70%
- **Functions**: 70%
- **Lines**: 70%
- **Statements**: 70%

Check coverage:
```bash
npm run test:coverage
```

Coverage report location: `frontend/coverage/lcov-report/index.html`

---

## Backend Testing (.NET Unit Tests)

### Setup

The test project is pre-configured in `PesoAPI.Tests/`. Ensure you have:
- .NET SDK 10.0 or later
- Visual Studio, VS Code, or Rider (optional but recommended)

### Running Tests

```bash
cd backend

# Run all tests
dotnet test

# Run with verbose output
dotnet test -v normal

# Run specific test class
dotnet test --filter "ClassName=PesoControllerTests"

# Run with code coverage (requires OpenCover)
dotnet test /p:CollectCoverage=true

# Run tests in watch mode (requires dotnet-watch)
dotnet watch test
```

### Test Files

#### 1. Controller Tests (`PesoAPI.Tests/Controllers/`)

**PesoControllerTests.cs** - Tests for the PesoController API endpoints
- `GetDados()` - Fetch all or filtered weight records
  - Without date range
  - With date range
  - Invalid date format handling
- `SalvarRegistro()` - Save/update weight record
  - Valid data
  - Invalid weight validation
  - Duplicate date handling
- `DeletarRegistro()` - Delete weight record
  - Existing records
  - Non-existent records
- `ImportarCSV()` - Import CSV file
  - Valid file import
  - Invalid file handling

#### 2. Service Tests (`PesoAPI.Tests/Services/`)

**PesoServiceTests.cs** - Tests for business logic
- Data validation
- Date range filtering
- Weight constraints (0.1 - 500 kg)
- Error handling

#### 3. Repository Tests (`PesoAPI.Tests/Repositories/`)

**PesoRepositoryTests.cs** - Tests for data access
- Uses in-memory database for isolation
- CRUD operations
- Query filtering
- Database state management

### Test Fixtures

**TestDataBuilder.cs** - Reusable test data creation

```csharp
// Create single test record
var peso = TestDataBuilder.CreatePeso("2024-01-01", 80.5);

// Create list of test records
var pesos = TestDataBuilder.CreatePesoList(5);
```

### Writing New Tests

Use xUnit, Moq, and FluentAssertions:

```csharp
[Fact]
public async Task MyTest_WithScenario_ExpectedResult()
{
    // Arrange
    var mockRepo = new Mock<IRepository>();
    mockRepo.Setup(r => r.GetAsync()).ReturnsAsync(data);

    // Act
    var result = await service.DoSomething();

    // Assert
    result.Should().NotBeNull();
    mockRepo.Verify(r => r.GetAsync(), Times.Once);
}
```

### Test Naming Convention

Use this pattern for test names:
```
[MethodName]_[Scenario]_[ExpectedResult]
```

Examples:
- `SalvarRegistro_WithValidData_ReturnsPeso`
- `DeletarRegistro_WithNonExistentData_ReturnsNotFound`
- `GetDados_WithDateRange_ReturnsFiltered`

---

## Mocking Strategies

### Frontend

Use `jest.mock()` for external dependencies:

```typescript
jest.mock('recharts', () => ({
  LineChart: ({ children }) => <div>{children}</div>,
  // ... mock other components
}));
```

Mock API responses:
```typescript
mockedAxios.get.mockResolvedValue({ data: mockData });
```

### Backend

Use `Mock<T>` from Moq for interfaces:

```csharp
var mockRepository = new Mock<IPesoRepository>();
mockRepository.Setup(r => r.GetAsync())
    .ReturnsAsync(testData);
```

Use in-memory database for repository tests:
```csharp
var options = new DbContextOptionsBuilder<PesoContext>()
    .UseInMemoryDatabase("TestDb")
    .Options;
```

---

## Best Practices

### General

1. **Test one concern per test** - Each test should verify one behavior
2. **Use descriptive names** - Test name should explain what's being tested
3. **Arrange-Act-Assert** - Follow AAA pattern
4. **Keep tests simple** - Tests are documentation
5. **Avoid test interdependence** - Tests should run in any order

### Frontend Specific

1. **Mock external APIs** - Don't call real APIs in tests
2. **Use test-utils.tsx** - Consistent render with providers
3. **Test user interactions** - Use `userEvent` instead of `fireEvent`
4. **Snapshot tests cautiously** - Use only for stable UI
5. **Test accessibility** - Query by accessible roles/labels

### Backend Specific

1. **Use test doubles** - Mock external services
2. **Clean up before tests** - `beforeEach()` setup
3. **Test edge cases** - Boundary conditions (min/max weight)
4. **Verify interactions** - Check method calls with `Verify()`
5. **Use theory tests** - `[Theory]` for parameterized tests

---

## Continuous Integration

### GitHub Actions (Example)

```yaml
name: Tests

on: [push, pull_request]

jobs:
  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: cd frontend && npm install && npm run test:ci

  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-dotnet@v1
        with:
          dotnet-version: '10.0.0'
      - run: cd backend && dotnet test
```

---

## Troubleshooting

### Frontend Issues

**Tests timing out**
- Increase Jest timeout: `jest.setTimeout(10000)`
- Check for unresolved promises

**Module not found errors**
- Verify moduleNameMapper in jest.config.js
- Check import paths match actual files

**"Cannot find module" for styles**
- This is expected and okay - styles don't need to load in tests

### Backend Issues

**In-memory DB not persisting**
- Each test gets fresh database instance (use `IDisposable`)
- This is expected behavior for test isolation

**Null reference exceptions**
- Verify mocks are properly set up before assertions
- Check Setup() matches actual method signatures

**Tests fail locally but pass in CI**
- Check .NET SDK version consistency
- Verify appsettings.json exists in test project

---

## Test Execution Pipeline

```
┌─────────────────┐
│  Developer Runs │
│   npm test      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Jest Tests     │
│  Run in Watch   │
│  Mode           │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Push to GitHub  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  GitHub Actions │
│  - npm run      │
│    test:ci      │
│  - dotnet test  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Coverage Repo  │
│  Uploaded       │
└─────────────────┘
```

---

## Resources

**Frontend Testing**
- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Testing Best Practices](https://kentcdodds.com/blog/common-javascript-mistakes)

**Backend Testing**
- [xUnit.net](https://xunit.net/docs/getting-started/netcore)
- [Moq Documentation](https://github.com/moq/moq4/wiki/Quickstart)
- [FluentAssertions](https://fluentassertions.com/introduction)

---

## Quick Commands Reference

| Command | Purpose |
|---------|---------|
| `npm test` | Run frontend tests (watch mode) |
| `npm run test:coverage` | Frontend coverage report |
| `npm run test:ci` | Frontend tests for CI/CD |
| `dotnet test` | Run all backend tests |
| `dotnet test --filter "Class=PesoControllerTests"` | Run specific test class |
| `dotnet watch test` | Backend tests in watch mode |

---

## Future Improvements

- [ ] Add integration tests for API endpoints
- [ ] Setup code coverage tracking (Codecov)
- [ ] Add E2E tests with Cypress/Playwright
- [ ] Performance benchmarking tests
- [ ] API contract tests
- [ ] Test documentation automation

