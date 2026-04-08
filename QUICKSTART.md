# Quick Reference Guide

## Starting the Application

### Option 1: Docker Compose (Recommended)
```bash
cd peso-app-react-dotnet
docker-compose up -d
# Frontend: http://localhost:3000
# API: http://localhost:5000
# Swagger: http://localhost:5000/swagger
```

### Option 2: Manual Start
```bash
# Terminal 1 - Frontend
cd frontend
npm install
npm start
# Runs on http://localhost:3000

# Terminal 2 - Backend
cd backend/PesoApi
dotnet restore
dotnet ef database update
dotnet run
# Runs on http://localhost:5000
```

## Key Directories

```
frontend/           # React application
├── src/
│   ├── components/ # UI components
│   ├── services/   # API client
│   ├── App.tsx
│   └── index.css
├── public/
└── package.json

backend/            # .NET API
└── PesoApi/
    ├── Models/     # Data models
    ├── Data/       # Database context
    ├── Controllers/# API endpoints
    ├── Program.cs
    └── PesoApi.csproj
```

## Important Files to Know

### Frontend
- **pesoApi.ts** - API client with all HTTP methods
- **App.tsx** - Main component, state management
- **Grafico.tsx** - Weight chart with curve fitting
- **WeightForm.tsx** - CRUD form with validation
- **DateRangeFilter.tsx** - Date range selector
- **CSVImport.tsx** - CSV file import

### Backend
- **PesosController.cs** - All REST API endpoints
- **PesoRegistro.cs** - Data model
- **ApplicationDbContext.cs** - Database configuration
- **Program.cs** - Startup configuration

## Common Commands

### Frontend
```bash
npm start          # Start dev server
npm run build      # Production build
npm test           # Run tests
npm install <pkg>  # Add dependency
```

### Backend
```bash
dotnet run                           # Start API
dotnet watch run                     # Watch mode (auto-reload)
dotnet ef migrations add <Name>      # Create migration
dotnet ef database update            # Apply migrations
dotnet test                          # Run tests
dotnet publish -c Release            # Build for production
```

### Docker
```bash
docker-compose up -d                 # Start services
docker-compose down                  # Stop services
docker-compose logs -f <service>     # View logs
docker-compose ps                    # List running services
```

## API Quick Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/pesos` | Get all records (with optional date filters) |
| GET | `/api/pesos/{date}` | Get single record by date |
| POST | `/api/pesos` | Create or update record |
| DELETE | `/api/pesos/{date}` | Delete record |
| POST | `/api/pesos/import` | Import CSV file |

## Environment Variables

### Frontend
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_API_TIMEOUT=30000
```

### Backend
Set in `appsettings.Development.json`:
- `ConnectionStrings.DefaultConnection` - PostgreSQL connection string
- `Database.Type` - "PostgreSQL" or "SqlServer"

## Feature Checklist

Framework & Tools:
- ✅ React 18.2.0 with TypeScript
- ✅ .NET 8.0 Core API
- ✅ PostgreSQL / SQL Server support
- ✅ Docker containerization
- ✅ Tailwind CSS styling
- ✅ Recharts data visualization

Functionality:
- ✅ Weight CRUD operations
- ✅ Date range filtering
- ✅ Interactive graph with hover tooltips
- ✅ Click on data points to load
- ✅ CSV bulk import
- ✅ Polynomial curve fitting
- ✅ Statistics display
- ✅ Form validation

Localization:
- ✅ Portuguese-Brazilian dates (DD/MM/YYYY)
- ✅ Comma decimal separator
- ✅ Portuguese UI text

## Useful Links

- **Local Frontend:** http://localhost:3000
- **Local API:** http://localhost:5000
- **API Swagger:** http://localhost:5000/swagger
- **API Health:** http://localhost:5000/api/pesos
- **React DevTools:** Browser extension for React debugging
- **VS Code Extensions:** REST Client, C#, ES7+ React/Redux/React-Native snippets

## Database Schema

```sql
CREATE TABLE PesoRegistros (
    Data VARCHAR(10) PRIMARY KEY,        -- YYYY-MM-DD
    Peso DECIMAL(5,2) NOT NULL,          -- Weight in kg
    DataCriacao DATETIME DEFAULT NOW(),  -- Creation timestamp
    DataAtualizacao DATETIME NULL        -- Last update timestamp
);
```

## Next Steps

1. **Setup Local Environment** - Follow DEVELOPMENT.md for detailed setup
2. **Explore the Code** - Review component structure and API design
3. **Test Features** - Use Swagger UI to test all endpoints
4. **Deploy to AWS** - Follow README.md deployment instructions
5. **Add Authentication** - Implement if needed for production

## Getting Help

- Check DEVELOPMENT.md for detailed setup and troubleshooting
- Review README.md for architecture and deployment info
- Look at component comments for implementation details
- Check .NET API Swagger documentation at http://localhost:5000/swagger
