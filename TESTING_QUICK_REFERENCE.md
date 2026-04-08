# Testing Quick Reference

## Installation

### Frontend Dependencies
```bash
cd frontend
npm install
```

(No additional setup needed - testing libraries already in package.json)

### Backend Dependencies
```bash
cd backend
# Already configured in PesoAPI.Tests.csproj
# No additional setup needed
```

## Running Tests

### Quick Commands

```bash
# Frontend - Watch mode (interactive)
npm test

# Frontend - CI mode (one run, with coverage)
npm run test:ci
npm run test:coverage

# Backend - Single run
dotnet test

# Backend - Watch mode
dotnet watch test

# All tests via script
./test.sh all          # Run all tests
./test.sh coverage     # Generate coverage reports
```

## Test Organization

### Frontend Tests
```
frontend/src/
├── components/__tests__/
│   ├── Grafico.test.tsx
│   └── WeightForm.test.tsx
├── services/__tests__/
│   └── pesoApi.test.ts
├── contexts/__tests__/
│   └── AuthContext.test.tsx
├── test-utils.tsx              # Custom render & mocks
└── setupTests.ts               # Jest config
```

**Key Files:**
- `jest.config.js` - Jest configuration
- `setupTests.ts` - Global test setup
- `test-utils.tsx` - Custom render function with providers

### Backend Tests
```
backend/
├── PesoAPI/                    # Main project
└── PesoAPI.Tests/
    ├── Controllers/
    │   └── PesoControllerTests.cs
    ├── Services/
    │   └── PesoServiceTests.cs
    ├── Repositories/
    │   └── PesoRepositoryTests.cs
    ├── Fixtures/
    │   └── TestDataBuilder.cs
    └── PesoAPI.Tests.csproj
```

**Key Files:**
- `Fixtures/TestDataBuilder.cs` - Reusable test data
- `*.Tests.cs` - Individual test classes

## Coverage Reports

### Frontend
```bash
npm run test:coverage
# Output: frontend/coverage/lcov-report/index.html
```

### Backend
```bash
cd backend
dotnet test /p:CollectCoverage=true /p:CoverageFormat=lcov
# Output: coverage report
```

## Writing Tests

### Frontend Example
```typescript
import { render, screen } from 'src/test-utils';

describe('MyComponent', () => {
  test('renders heading', () => {
    render(<MyComponent />);
    expect(screen.getByRole('heading')).toBeInTheDocument();
  });
});
```

### Backend Example
```csharp
[Fact]
public async Task MyMethod_WithCondition_ReturnsExpected()
{
    // Arrange
    var mock = new Mock<IService>();
    mock.Setup(s => s.GetAsync()).ReturnsAsync(data);

    // Act
    var result = await service.DoSomething();

    // Assert
    result.Should().NotBeNull();
    mock.Verify(s => s.GetAsync(), Times.Once);
}
```

## Test Commands Summary

| Command | What It Does |
|---------|-------------|
| `npm test` | Frontend tests (watch) |
| `npm run test:ci` | Frontend tests (CI mode) |
| `npm run test:coverage` | Frontend tests + coverage |
| `dotnet test` | Backend tests |
| `dotnet watch test` | Backend tests (watch) |
| `./test.sh all` | All tests |
| `./test.sh coverage` | All coverage reports |

## Debugging Tests

### Frontend
```bash
# Run specific test file
npm test -- Grafico.test.tsx

# Verbose output
npm test -- --verbose

# Stop on first test failure
npm test -- --bail
```

### Backend
```bash
# Run specific test class
dotnet test --filter "ClassName=PesoControllerTests"

# Verbose output
dotnet test -v normal

# Stop on first failure
dotnet test -v quiet
```

## CI/CD Integration

Tests run automatically on:
- Pull requests to `main` or `develop`
- Commits to `main` or `develop`

Workflow file: `.github/workflows/tests.yml`

## Coverage Targets

- **Lines**: 70%
- **Branches**: 70%
- **Functions**: 70%
- **Statements**: 70%

Run `npm run test:coverage` to check frontend coverage

## Common Issues

### Frontend
**Tests timeout** → Increase timeout: `jest.setTimeout(10000)`
**Module errors** → Check `jest.config.js` moduleNameMapper
**Import issues** → Use absolute imports with setupTests

### Backend
**DB not persisting** → Normal - each test gets fresh DB
**Mock exceptions** → Verify Setup() matches method signature
**Path issues** → Use `dotnet test` from backend directory

## Next Steps

1. **Write tests** for new features (follow existing patterns)
2. **Check coverage** with `npm run test:coverage` and `dotnet test /p:CollectCoverage=true`
3. **Maintain tests** when refactoring code
4. **Document** complex test scenarios

## Resources

- [Frontend Testing Library Docs](https://testing-library.com/docs/react-testing-library/intro/)
- [Backend xUnit Docs](https://xunit.net/docs/getting-started/netcore)
- [Moq Documentation](https://github.com/moq/moq4/wiki/Quickstart)

## Still Need Help?

See `TESTING_GUIDE.md` for comprehensive documentation!
