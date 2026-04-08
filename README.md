# Peso App - React + .NET Core + AWS

Weight tracking application converted from Python/Tkinter desktop app to cloud-based web application.

## Architecture Overview

```
┌──────────────────────────────────────────────────────────────┐
│                     AWS Cloud Infrastructure                 │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────────────┐          ┌────────────────────┐    │
│  │   React Frontend    │          │   .NET Core API    │    │
│  │   (AWS AppRunner)   │────────▶ │  (AWS AppRunner)   │    │
│  │                     │          │                    │    │
│  │  - Port: 3000       │          │  - Port: 5000      │    │
│  │  - TypeScript       │          │  - C#              │    │
│  │  - Recharts         │          │  - REST API        │    │
│  │  - React DatePicker │          │  - EF Core         │    │
│  │  - Tailwind CSS     │          │                    │    │
│  └─────────────────────┘          └────────────────────┘    │
│                                            │                 │
│                                            ▼                 │
│                                   ┌─────────────────┐        │
│                                   │   AWS RDS       │        │
│                                   │  - PostgreSQL   │        │
│                                   │  - SQL Server   │        │
│                                   │                 │        │
│                                   └─────────────────┘        │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

## Project Structure

```
peso-app-react-dotnet/
├── frontend/                    # React TypeScript application
│   ├── src/
│   │   ├── components/         # React components
│   │   │   ├── Grafico.tsx     # Weight evolution chart with polynomial fitting
│   │   │   ├── WeightForm.tsx  # CRUD form with validation
│   │   │   ├── DateRangeFilter.tsx  # Date range selector
│   │   │   └── CSVImport.tsx   # CSV import handler
│   │   ├── services/
│   │   │   └── pesoApi.ts      # Axios API client with TypeScript interfaces
│   │   ├── App.tsx             # Main app component with state management
│   │   ├── index.tsx           # React entry point
│   │   └── index.css           # Tailwind + custom styles
│   ├── public/
│   │   └── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── tailwind.config.js
│
├── backend/                     # .NET 8.0 Core API
│   └── PesoApi/
│       ├── Models/
│       │   └── PesoRegistro.cs        # Data model with validation
│       ├── Data/
│       │   └── ApplicationDbContext.cs # EF Core DbContext
│       ├── Controllers/
│       │   └── PesosController.cs     # REST API endpoints (CRUD + CSV import)
│       ├── Program.cs                  # Dependency injection & middleware config
│       ├── appsettings.json           # Production settings
│       ├── appsettings.Development.json
│       └── PesoApi.csproj             # NuGet dependencies
│
├── docker-compose.yml          # Local development: Frontend + API + PostgreSQL
├── Dockerfile.backend          # .NET API containerization
├── Dockerfile.frontend         # React app containerization
├── .gitignore
└── README.md (this file)
```

## Prerequisites

- **Node.js 18+** (for React frontend)
- **.NET 8.0 SDK** (for API backend)
- **Docker & Docker Compose** (for containerized development - recommended)
- **PostgreSQL 15+** or **SQL Server 2019+** (for database)
- **AWS Account** (for cloud deployment with AppRunner & RDS)

## Quick Start with Docker Compose

```bash
# Clone repository
git clone <repository-url>
cd peso-app-react-dotnet

# Start all services (frontend, API, PostgreSQL)
docker-compose up -d

# Wait for services to initialize (~30 seconds)
# Services will be available at:
# - Frontend: http://localhost:3000
# - API: http://localhost:5000
# - API Docs (Swagger): http://localhost:5000/swagger
```

View logs:
```bash
docker-compose logs -f
```

Stop services:
```bash
docker-compose down
```

## Local Development Setup (Without Docker)

### Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start development server (runs on http://localhost:3000)
npm start

# Build for production
npm run build
```

Requires `REACT_APP_API_URL` environment variable pointing to API (default: `http://localhost:5000/api`)

### Backend Setup
```bash
cd backend/PesoApi

# Restore NuGet packages
dotnet restore

# Create and apply database migrations
dotnet ef database update

# Start API server (runs on https://localhost:5001 or http://localhost:5000)
dotnet run

# Watch mode for development
dotnet watch run
```

Requires connection string in `appsettings.Development.json` pointing to PostgreSQL or SQL Server.

## Features

- ✅ **Portuguese-Brazilian Localization**
  - Date format: DD/MM/YYYY (display), YYYY-MM-DD (storage)
  - Decimal separator: comma (,) with dot (.) fallback
  - Portuguese UI labels and error messages

- ✅ **Interactive Weight Tracking**
  - Chart visualization with Recharts
  - Hover tooltips showing date and weight
  - Click on data points to load into edit form
  - Date range filtering with calendar pickers

- ✅ **CRUD Operations**
  - Create new weight records
  - Update existing records
  - Delete records with confirmation
  - Form validation with user-friendly error messages

- ✅ **Data Import**
  - CSV upload with bulk import
  - Validates date format (YYYY-MM-DD) and weight range (0.1-500 kg)
  - Reports import summary and errors

- ✅ **Analytics**
  - Polynomial curve fitting (Linear, Quadratic, Cubic)
  - Statistics display (count, min, max, average)
  - Date range filtering for trend analysis

- ✅ **Responsive Design**
  - Mobile-friendly layout with Tailwind CSS
  - 3-column desktop layout (form, graph, stats)
  - Touch-friendly controls for mobile devices

- ✅ **Type Safety**
  - Full TypeScript on frontend
  - Strong typing on .NET backend with C#
  - Shared data contracts between frontend and API

- ✅ **Containerization**
  - Docker images for both services
  - Docker Compose for local orchestration
  - Ready for AWS ECR and AppRunner deployment

## API Endpoints

### Get All Weight Records
```
GET /api/pesos?dataInicio=2024-01-01&dataFim=2024-12-31
Content-Type: application/json

Response (200 OK):
[
  {"data": "2024-01-15", "peso": 82.5, "dataCriacao": "2024-01-15T10:30:00Z"},
  {"data": "2024-01-16", "peso": 82.3, "dataCriacao": "2024-01-16T09:15:00Z"}
]
```

### Get Single Record by Date
```
GET /api/pesos/2024-01-15

Response (200 OK):
{
  "data": "2024-01-15",
  "peso": 82.5,
  "dataCriacao": "2024-01-15T10:30:00Z",
  "dataAtualizacao": null
}
```

### Create or Update Record
```
POST /api/pesos
Content-Type: application/json

Request Body:
{
  "data": "2024-01-15",
  "peso": 82.5
}

Response (201 Created / 200 OK):
{
  "data": "2024-01-15",
  "peso": 82.5,
  "dataCriacao": "2024-01-15T10:30:00Z",
  "dataAtualizacao": "2024-01-15T10:35:00Z"
}
```

### Delete Record
```
DELETE /api/pesos/2024-01-15

Response: 204 No Content
```

### Import CSV File
```
POST /api/pesos/import
Content-Type: multipart/form-data

Form Data:
- file: <CSV file>

Response (200 OK):
{
  "importados": 15,
  "erros": []
}
```

## CSV Import Format

Two columns without headers (date and weight):

```csv
2024-01-15,82.5
2024-01-16,82.3
2024-01-17,82.1
2024-01-18,81.9
2024-01-19,81.8
```

**Format requirements:**
- Date: `YYYY-MM-DD`
- Weight: Decimal number (0.1 to 500 kg), accepts both `.` and `,` as decimal separator

## Production Deployment on AWS

### Prerequisites
- AWS CLI configured with credentials
- ECR repositories created for backend and frontend
- RDS PostgreSQL or SQL Server instance
- AppRunner service configured
- CloudFormation stack for infrastructure (optional)

### Step 1: Build and Push Docker Images to ECR

```bash
# Set variables
AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
AWS_REGION=us-east-1
REGISTRY=$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com

# Login to ECR
aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $REGISTRY

# Build and push backend
docker build -t $REGISTRY/peso-api-backend:latest -f Dockerfile.backend .
docker push $REGISTRY/peso-api-backend:latest

# Build and push frontend
docker build -t $REGISTRY/peso-app-frontend:latest -f Dockerfile.frontend .
docker push $REGISTRY/peso-app-frontend:latest
```

### Step 2: Create RDS Database

```bash
# For PostgreSQL
aws rds create-db-instance \
  --db-instance-identifier peso-app-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --engine-version 15.3 \
  --master-username postgres \
  --master-user-password YourSecurePassword123! \
  --allocated-storage 20 \
  --publicly-accessible false \
  --vpc-security-group-ids sg-xxxxxxxx

# Or for SQL Server
aws rds create-db-instance \
  --db-instance-identifier peso-app-db \
  --db-instance-class db.t3.micro \
  --engine sqlserver-ex \
  --master-username admin \
  --master-user-password YourSecurePassword123! \
  --allocated-storage 20
```

### Step 3: Create AppRunner Services

Use AWS Console or CLI:

**For Backend API:**
```bash
aws apprunner create-service \
  --service-name peso-api \
  --source-configuration ImageRepository={ImageIdentifier=$REGISTRY/peso-api-backend:latest,ImageRepositoryType=ECR,ImageConfiguration={Port=5000}} \
  --cpu 0.25 --memory 512 \
  --auto-scaling-config MaxConcurrency=40,MaxSize=3,MinSize=1 \
  --region $AWS_REGION
```

**For Frontend:**
```bash
aws apprunner create-service \
  --service-name peso-app-frontend \
  --source-configuration ImageRepository={ImageIdentifier=$REGISTRY/peso-app-frontend:latest,ImageRepositoryType=ECR,ImageConfiguration={Port=3000}} \
  --cpu 0.25 --memory 512 \
  --auto-scaling-config MaxConcurrency=40,MaxSize=3,MinSize=1 \
  --region $AWS_REGION
```

### Step 4: Configure Environment Variables

Set in AppRunner service environment:
- **Backend:** `ConnectionStrings__DefaultConnection`, `Database__Type`
- **Frontend:** `REACT_APP_API_URL` (API endpoint URL)

## Database Migrations

Using Entity Framework Core:

```bash
cd backend/PesoApi

# Create new migration
dotnet ef migrations add MigrationName

# Apply migrations to database
dotnet ef database update

# Revert to previous migration
dotnet ef database update PreviousMigrationName
```

## Technology Stack

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 18.2.0 | UI framework |
| TypeScript | 5.x | Type safety |
| Recharts | 2.8.0 | Data visualization |
| react-datepicker | 4.16.0 | Date selection |
| Tailwind CSS | 3.3.0 | Styling |
| Axios | 1.4.0 | HTTP client |
| date-fns | 2.x | Date utilities |

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| .NET | 8.0 | Framework |
| ASP.NET Core | 8.0 | Web API |
| Entity Framework Core | 8.0 | ORM |
| PostgreSQL Driver | 8.0.0 | Database |
| SQL Server Driver | 8.0.0 | Database (alternative) |
| CsvHelper | 30.0.0 | CSV parsing |
| Swagger/Swashbuckle | 6.4.6 | API documentation |

### DevOps & Cloud
| Technology | Purpose |
|-----------|---------|
| Docker | Containerization |
| Docker Compose | Local orchestration |
| AWS AppRunner | Container hosting |
| AWS RDS | Managed database |
| AWS ECR | Container registry |
| AWS CloudFormation | Infrastructure as Code |

## Troubleshooting

### Docker Compose Issues
```bash
# Clean start (remove all containers and volumes)
docker-compose down -v
docker-compose up -d

# View logs
docker-compose logs -f api
docker-compose logs -f frontend
```

### Database Connection Issues
- Verify RDS endpoint and security group allows inbound traffic
- Check credentials in connection string
- For local development, ensure PostgreSQL is running: `psql -U postgres`

### API Endpoint Not Responding
- Check CORS configuration in `Program.cs`
- Verify `REACT_APP_API_URL` environment variable is set correctly
- Ensure API is running on correct port: `netstat -an | grep 5000`

### Weight Validation Errors
- Ensure weight is between 0.1 and 500 kg
- Use comma (,) or dot (.) as decimal separator
- Example formats: "82,5" or "82.5"

## Performance Considerations

- **Frontend:** Code splitting with React.lazy() for route-based optimization
- **Backend:** Database indexing on `Data` field for faster queries
- **Database:** Archiving old records to separate table for better query performance
- **Caching:** Consider Redis caching layer for frequently accessed date ranges

## Security Notes

- Store sensitive data (connection strings, API keys) in environment variables
- Use HTTPS in production (AppRunner handles this automatically)
- Validate all user inputs on both client and server
- Use SQL parameterized queries (EF Core does this automatically)
- Consider adding authentication/authorization for production use
- Implement rate limiting on API endpoints
- Use environment-specific configurations

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - See LICENSE file for details

## Support

For issues and questions:
- GitHub Issues: [Project Issues](https://github.com/project/issues)
- Documentation: See /docs folder
- Email: support@example.com
