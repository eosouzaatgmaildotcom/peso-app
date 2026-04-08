# Local Development Guide

## Prerequisites

- **Node.js 18.x** or higher
- **.NET 8.0 SDK**
- **PostgreSQL 15+** (or SQL Server)
- **Docker & Docker Compose** (optional but recommended)

## Setup Option 1: Docker Compose (Recommended)

The easiest way to start development is with Docker Compose, which includes PostgreSQL, the .NET API, and React frontend.

```bash
# Start all services
docker-compose up -d

# Wait for services to initialize (30-60 seconds)

# Check service status
docker-compose ps

# View logs
docker-compose logs -f

# Access applications:
# - Frontend: http://localhost:3000
# - API: http://localhost:5000
# - Swagger UI: http://localhost:5000/swagger
```

### Useful Docker Commands

```bash
# View logs for specific service
docker-compose logs -f api
docker-compose logs -f frontend
docker-compose logs -f postgres

# Restart a service
docker-compose restart api

# Stop all services (keeps volumes)
docker-compose stop

# Stop and remove all services and volumes
docker-compose down -v

# Rebuild containers after code changes
docker-compose up -d --build
```

## Setup Option 2: Local Development (Without Docker)

### Frontend Setup

```bash
cd frontend

# Install npm dependencies
npm install

# Start development server
npm start
```

The frontend runs on `http://localhost:3000` and will auto-reload on code changes.

**Environment Variables** (create `.env` file in frontend directory):
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_API_TIMEOUT=30000
```

### Backend Setup

First, ensure PostgreSQL is running locally:

```bash
# On macOS with Homebrew
brew services start postgresql

# On Linux
sudo systemctl start postgresql

# Create database and user
psql -U postgres
> CREATE USER peso_user WITH PASSWORD 'peso_password';
> CREATE DATABASE peso_db OWNER peso_user;
> GRANT ALL PRIVILEGES ON DATABASE peso_db TO peso_user;
> \q
```

Then start the .NET API:

```bash
cd backend/PesoApi

# Restore dependencies
dotnet restore

# Apply database migrations
dotnet ef database update

# Start the API server
dotnet run

# Or use watch mode for auto-reload on changes
dotnet watch run
```

The API runs on `https://localhost:5001` (HTTPS) or http://localhost:5000 (HTTP).

Update `appsettings.Development.json` with your PostgreSQL connection string if needed:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=peso_db;Username=peso_user;Password=peso_password;"
  }
}
```

## Database Migrations

When you modify models in the .NET API:

```bash
cd backend/PesoApi

# Create a new migration
dotnet ef migrations add DescriptionOfChange

# Apply the migration
dotnet ef database update

# Remove the last unapplied migration
dotnet ef migrations remove

# Revert to a previous migration
dotnet ef database update PreviousMigrationName
```

## Testing Endpoints

### Using curl

```bash
# Get all records
curl http://localhost:5000/api/pesos

# Get single record
curl http://localhost:5000/api/pesos/2024-01-15

# Create/Update record
curl -X POST http://localhost:5000/api/pesos \
  -H "Content-Type: application/json" \
  -d '{"data":"2024-01-15","peso":82.5}'

# Delete record
curl -X DELETE http://localhost:5000/api/pesos/2024-01-15

# Import CSV
curl -X POST http://localhost:5000/api/pesos/import \
  -F "file=@data.csv"
```

### Using Swagger UI

Navigate to `http://localhost:5000/swagger` to test all endpoints with an interactive UI.

### Using VS Code REST Client Extension

Create a file `test.http`:

```http
### Get all pesos
GET http://localhost:5000/api/pesos

### Get peso by date
GET http://localhost:5000/api/pesos/2024-01-15

### Create peso
POST http://localhost:5000/api/pesos
Content-Type: application/json

{
  "data": "2024-01-20",
  "peso": 81.5
}

### Delete peso
DELETE http://localhost:5000/api/pesos/2024-01-15
```

Then click "Send Request" above each request.

## Project File Structure

### Frontend Components

- **App.tsx**: Main application component with state management and tab navigation
- **Grafico.tsx**: Recharts line chart with polynomial curve fitting
- **WeightForm.tsx**: CRUD form with date picker and validation
- **DateRangeFilter.tsx**: Date range selector component
- **CSVImport.tsx**: File upload and CSV import handler
- **pesoApi.ts**: Axios HTTP client for API communication

### Backend Controllers

- **PesosController.cs**: REST API endpoints
  - GET `/api/pesos` - List all records with optional date filtering
  - GET `/api/pesos/{data}` - Get single record
  - POST `/api/pesos` - Create or update record
  - DELETE `/api/pesos/{data}` - Delete record
  - POST `/api/pesos/import` - Import CSV file

### Backend Models

- **PesoRegistro.cs**: Data model with validation attributes
- **ApplicationDbContext.cs**: EF Core database context
- **PesosController.cs**: DTO classes (CreatePesoDto, ImportPesoDto, ImportResultDto)

## Common Development Tasks

### Update React Dependencies

```bash
cd frontend
npm update
npm audit fix
```

### Update .NET Dependencies

```bash
cd backend/PesoApi
dotnet restore
dotnet list package --outdated
```

### Format Code

**Frontend:**
```bash
cd frontend
npm run format  # If prettier is configured
```

**Backend:**
```bash
cd backend/PesoApi
dotnet format
```

### Run Tests (when available)

```bash
# Frontend unit tests
cd frontend
npm test

# Backend unit tests
cd backend/PesoApi
dotnet test
```

## Debugging

### Frontend Debugging

1. Open `http://localhost:3000` in Chrome/Edge
2. Press `F12` to open DevTools
3. Go to Sources tab to set breakpoints
4. Use Console tab for debugging

### Backend Debugging

**Using VS Code:**
1. Install C# extension
2. Press `F5` to start debugging
3. Breakpoints work automatically

**Using Visual Studio:**
1. Open the .NET project in Visual Studio
2. Press `F5` to start debugging
3. Set breakpoints in the code

## Environment Variables

### Frontend (.env file)

```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_API_TIMEOUT=30000
```

### Backend (appsettings.Development.json)

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Debug"
    }
  },
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=peso_db;Username=peso_user;Password=peso_password;"
  },
  "Database": {
    "Type": "PostgreSQL"
  }
}
```

## Troubleshooting

### Port Already in Use

```bash
# Find process using port 3000 (frontend)
lsof -i :3000

# Find process using port 5000 (API)
lsof -i :5000

# Kill process
kill -9 <PID>
```

### Docker Issues

```bash
# Clear everything and start fresh
docker-compose down -v
docker system prune -a
docker-compose up -d --build
```

### PostgreSQL Connection Issues

```bash
# Check if PostgreSQL is running
psql -U postgres

# Test connection string
psql -h localhost -U peso_user -d peso_db

# Restart PostgreSQL
brew services restart postgresql  # macOS
```

### .NET Build Errors

```bash
# Clean and rebuild
cd backend/PesoApi
dotnet clean
dotnet build
```

## Performance Tips

1. **Frontend:** Use React DevTools to identify unnecessary re-renders
2. **Backend:** Use EF Core `AsNoTracking()` for read-only queries
3. **Database:** Add indexes on frequently queried columns (`Data` field)
4. **API:** Enable compression middleware for faster responses

## Next Steps

- Read the main [README.md](../README.md) for architecture details
- Check [DEPLOYMENT.md](../docs/DEPLOYMENT.md) for AWS deployment instructions
- Review the original Python app for feature details and localization requirements
