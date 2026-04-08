# AWS Deployment Guide for Peso App

This guide explains how to deploy the React + .NET Core weight tracking application to AWS using CloudFormation.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         AWS Cloud                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌────────────────────┐         ┌──────────────────────┐        │
│  │   CloudFront CDN   │◄───────►│  S3 Bucket (React)   │        │
│  │                    │         │  - Static assets     │        │
│  │  - Caching         │         │  - Compiled bundle   │        │
│  │  - HTTPS enforced  │         │  - index.html        │        │
│  └────────────────────┘         └──────────────────────┘        │
│           ▲                                                       │
│           │                                                       │
│           │ HTTPS                                                │
│           │                                                       │
│  ┌────────┴──────────────────────────────────────────┐          │
│  │           Users / Browsers / Mobile               │          │
│  └───────────────────────────────────────────────────┘          │
│                                                                   │
│  ┌────────────────────┐         ┌──────────────────────┐        │
│  │  App Runner        │◄───────►│   .NET Core API      │        │
│  │  Service           │         │  - Port 5000         │        │
│  │  - Auto-scaling    │         │  - SQLite Database   │        │
│  │  - Container mgmt  │         │  - Health checks     │        │
│  │  - IAM integrated  │         │  - CORS enabled      │        │
│  └────────────────────┘         └──────────────────────┘        │
│                                                                   │
│  ┌────────────────────┐         ┌──────────────────────┐        │
│  │  SSM Parameter     │         │  CloudWatch Logs     │        │
│  │  Store             │         │  & Alarms            │        │
│  │  - Google Client   │         │  - Monitor health    │        │
│  │  - API URLs        │         │  - CPU/Memory alerts │        │
│  └────────────────────┘         └──────────────────────┘        │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

## Prerequisites

1. **AWS Account** with appropriate permissions
2. **AWS CLI** installed and configured
3. **Docker** installed locally
4. **ECR Repository** created for .NET API image
5. **Google OAuth Client ID** from Google Cloud Console

## Step-by-Step Deployment

### Step 1: Build and Push Docker Image

```bash
# 1. Navigate to backend directory
cd peso-app-react-dotnet/backend

# 2. Create Dockerfile if not exists
cat > Dockerfile << 'EOF'
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY . .
RUN dotnet build -c Release
RUN dotnet publish -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=runtime /app/publish .
EXPOSE 5000
ENV ASPNETCORE_URLS=http://+:5000
ENTRYPOINT ["dotnet", "PesoAPI.dll"]
EOF

# 3. Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com

# 4. Create ECR repository (if not exists)
aws ecr create-repository \
  --repository-name peso-api \
  --region us-east-1

# 5. Build Docker image
docker build -t peso-api:latest .

# 6. Tag image for ECR
docker tag peso-api:latest <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/peso-api:latest

# 7. Push to ECR
docker push <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/peso-api:latest
```

### Step 2: Deploy CloudFormation Stack

```bash
# Navigate to project root
cd peso-app-react-dotnet

# Set your parameters
GOOGLE_CLIENT_ID="844022709814-lm2rnot8bdlphfq8vo4b7082m0vgkfor.apps.googleusercontent.com"
DOCKER_IMAGE_URI="<ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/peso-api:latest"
ENVIRONMENT="prod"
REGION="us-east-1"

# Create the stack
aws cloudformation create-stack \
  --stack-name peso-app-stack \
  --template-body file://cloudformation.yaml \
  --parameters \
    ParameterKey=GoogleClientId,ParameterValue=$GOOGLE_CLIENT_ID \
    ParameterKey=DockerImageUri,ParameterValue=$DOCKER_IMAGE_URI \
    ParameterKey=EnvironmentName,ParameterValue=$ENVIRONMENT \
    ParameterKey=AppName,ParameterValue=peso-app \
  --capabilities CAPABILITY_NAMED_IAM \
  --region $REGION

# Wait for stack creation
aws cloudformation wait stack-create-complete \
  --stack-name peso-app-stack \
  --region $REGION

# Get stack outputs
aws cloudformation describe-stacks \
  --stack-name peso-app-stack \
  --query 'Stacks[0].Outputs' \
  --region $REGION
```

### Step 3: Build and Deploy React Frontend

```bash
# 1. Navigate to frontend directory
cd frontend

# 2. Create .env.production with CloudFront URL
# Get API_URL from CloudFormation outputs
API_URL="https://<CLOUDFRONT_DISTRIBUTION_DOMAIN>/api"
echo "REACT_APP_API_URL=$API_URL" > .env.production
echo "REACT_APP_GOOGLE_CLIENT_ID=$GOOGLE_CLIENT_ID" >> .env.production

# 3. Build React application
npm run build

# 4. Upload to S3
S3_BUCKET="peso-app-frontend-prod-<ACCOUNT_ID>"
aws s3 sync build/ s3://$S3_BUCKET/ \
  --delete \
  --cache-control "public, max-age=31536000" \
  --content-type application/javascript

# 5. Invalidate CloudFront cache
CLOUDFRONT_ID="<DISTRIBUTION_ID>" # From CloudFormation outputs
aws cloudfront create-invalidation \
  --distribution-id $CLOUDFRONT_ID \
  --paths "/*"
```

## Configuration

### Environment Variables

The CloudFormation template sets the following environment variables for App Runner:

- `ASPNETCORE_ENVIRONMENT`: Production
- `ASPNETCORE_URLS`: http://+:5000
- `ASPNETCORE_HTTP_PORT`: 5000
- `GOOGLE_CLIENT_ID`: Your Google OAuth Client ID
- `FRONTEND_URL`: CloudFront distribution URL

### CORS Configuration

Update your .NET API Startup.cs to enable CORS:

```csharp
services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", builder =>
    {
        builder
            .WithOrigins("https://<CLOUDFRONT_DOMAIN>")
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials();
    });
});

app.UseCors("AllowFrontend");
```

### Database Configuration

SQLite database will be stored in the container's `/app` directory. For persistence across deployments:

1. **Option A**: Move database to EBS volume (requires custom VPC setup)
2. **Option B**: Migrate to RDS (recommended for production)
3. **Option C**: Store database in S3 (not recommended for SQLite)

For RDS migration:
```csharp
// Update appsettings.json
"ConnectionStrings": {
  "DefaultConnection": "Host=<RDS_ENDPOINT>;Database=peso;Username=admin;Password=<PASSWORD>"
}
```

## Monitoring and Maintenance

### View Logs

```bash
# App Runner logs
aws logs get-log-events \
  --log-group-name /aws/apprunner/peso-app-api-prod \
  --log-stream-name $(aws logs describe-log-streams \
    --log-group-name /aws/apprunner/peso-app-api-prod \
    --query 'logStreams[0].logStreamName' \
    --output text) \
  --region us-east-1
```

### CloudWatch Metrics

Monitor these metrics in CloudWatch:

- **App Runner**: CPUUtilization, MemoryUtilization, ActiveConnections
- **CloudFront**: BytesDownloaded, Requests, CacheHitRate
- **S3**: BucketSizeBytes, NumberOfObjects

### Update Stack

```bash
# Update with new parameters
aws cloudformation update-stack \
  --stack-name peso-app-stack \
  --template-body file://cloudformation.yaml \
  --parameters \
    ParameterKey=DockerImageUri,ParameterValue=$NEW_DOCKER_IMAGE_URI \
    ParameterKey=GoogleClientId,ParameterValue=$GOOGLE_CLIENT_ID \
    ParameterKey=EnvironmentName,ParameterValue=prod \
  --capabilities CAPABILITY_NAMED_IAM \
  --region us-east-1
```

## Cost Optimization

### Estimated Monthly Costs (US East 1):

- **App Runner**: ~$5-15/month (1 vCPU, 2GB RAM, 0.5M requests)
- **CloudFront**: ~$5-20/month (data transfer)
- **S3**: ~$1/month (storage + requests)
- **CloudWatch**: ~$2-5/month (logs + alarms)

**Total**: ~$13-41/month

### Cost Reduction:

1. Use smaller App Runner instance for dev/staging
2. Set CloudFront cache TTLs appropriately
3. Enable S3 lifecycle policies for old objects
4. Use per-request CloudWatch pricing

## Scaling Configuration

### Auto-Scaling (App Runner)

App Runner automatically scales based on:
- CPU utilization
- Memory utilization  
- Active connections

Current settings:
- Min instances: 1
- Max instances: 10 (default, adjustable)
- CPU threshold: 70% (default)

Adjust in CloudFormation:
```yaml
InstanceConfiguration:
  Cpu: '2 vCPU'      # Scale up
  Memory: '4 GB'     # Increase memory
```

### CloudFront Caching

- Static assets: 1 year cache
- API requests: No cache (real-time)
- HTML: 1 hour cache

## Troubleshooting

### App Runner Service Won't Start

```bash
# Check logs
aws logs tail /aws/apprunner/peso-app-api-prod --follow

# Check health
aws apprunner describe-service \
  --service-arn <SERVICE_ARN> \
  --query 'Service.ServiceStatus'
```

### Frontend Not Loading

1. Check S3 bucket has index.html
2. Check CloudFront distribution is enabled
3. Invalidate CloudFront cache
4. Check browser console for CORS errors

### API Calls Failing

1. Verify FRONTEND_URL matches CloudFront domain
2. Check App Runner health checks
3. Verify Google OAuth client ID is correct
4. Check CloudWatch logs for errors

## Security Considerations

1. **HTTPS Enforced**: All traffic uses HTTPS/TLS 1.3
2. **S3 Block Public Access**: Enabled (CloudFront only)
3. **IAM Roles**: Least-privilege access
4. **Secrets Management**: Use AWS Secrets Manager for sensitive data
5. **VPC (Optional)**: Add VPC configuration for private networking
6. **WAF**: Consider AWS WAF for DDoS protection

## Rollback

```bash
# In case of issues, rollback to previous stack
aws cloudformation update-stack \
  --stack-name peso-app-stack \
  --use-previous-template \
  --region us-east-1
```

## Cleanup

```bash
# Delete the entire stack and resources
aws cloudformation delete-stack \
  --stack-name peso-app-stack \
  --region us-east-1

# Wait for deletion
aws cloudformation wait stack-delete-complete \
  --stack-name peso-app-stack \
  --region us-east-1
```

**Note**: S3 bucket must be empty before deletion. Use:
```bash
aws s3 rm s3://peso-app-frontend-prod-<ACCOUNT_ID> --recursive
```

## Additional Resources

- [AWS App Runner Documentation](https://docs.aws.amazon.com/apprunner/)
- [CloudFormation Reference](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/)
- [App Runner Pricing](https://aws.amazon.com/apprunner/pricing/)
- [CloudFront Pricing](https://aws.amazon.com/cloudfront/pricing/)

## Support

For issues with deployment:

1. Check CloudFormation Events for stack creation errors
2. Review App Runner service logs
3. Check CloudWatch application logs
4. Verify all prerequisites are met
5. Ensure AWS credentials have correct permissions
