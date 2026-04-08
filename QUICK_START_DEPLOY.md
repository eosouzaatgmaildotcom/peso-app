# Quick Start: Deploying to AWS with CloudFormation

## Prerequisites Checklist

- [ ] AWS Account with billing enabled
- [ ] AWS CLI installed (`aws --version`)
- [ ] AWS credentials configured (`aws configure`)
- [ ] Docker installed (`docker --version`)
- [ ] Google OAuth Client ID (from Google Cloud Console)
- [ ] Node.js installed (`node --version`)
- [ ] .NET SDK installed (`dotnet --version`)

## Quick Deployment (5 minutes)

### 1. Set Environment Variables

```bash
# Navigate to project root
cd peso-app-react-dotnet

# Set your Google Client ID
export GOOGLE_CLIENT_ID="844022709814-lm2rnot8bdlphfq8vo4b7082m0vgkfor.apps.googleusercontent.com"

# Set AWS region (optional, defaults to us-east-1)
export AWS_REGION="us-east-1"

# Set environment name (optional, defaults to prod)
export ENVIRONMENT="prod"
```

### 2. Run Deployment Script

```bash
# Make script executable
chmod +x deploy.sh

# Run deployment
./deploy.sh deploy
```

The script will:
1. ✅ Check all prerequisites
2. ✅ Create/connect to ECR repository
3. ✅ Build Docker image of .NET API
4. ✅ Push image to ECR
5. ✅ Deploy CloudFormation stack (App Runner + S3 + CloudFront)
6. ✅ Build React frontend
7. ✅ Upload to S3
8. ✅ Invalidate CloudFront cache

### 3. Access Your Application

After deployment completes, you'll see:

```
Access your application at:
Frontend: https://d111111abcdef8.cloudfront.net
API: https://xxxxxxxxxx.us-east-1.apprunner.aws.com
```

Open the **Frontend URL** in your browser!

---

## Manual Deployment (if script fails)

### Step 1: Build Docker Image and Push to ECR

```bash
# Login to AWS
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin $ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com

# Create ECR repository
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
aws ecr create-repository --repository-name peso-api --region us-east-1

# Build and push
docker build -t peso-api:latest backend/
docker tag peso-api:latest $ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/peso-api:latest
docker push $ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/peso-api:latest

# Save image URI for next step
export DOCKER_IMAGE_URI="$ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/peso-api:latest"
```

### Step 2: Deploy CloudFormation Stack

```bash
aws cloudformation create-stack \
  --stack-name peso-app-stack \
  --template-body file://cloudformation.yaml \
  --parameters \
    ParameterKey=GoogleClientId,ParameterValue=$GOOGLE_CLIENT_ID \
    ParameterKey=DockerImageUri,ParameterValue=$DOCKER_IMAGE_URI \
    ParameterKey=EnvironmentName,ParameterValue=prod \
    ParameterKey=AppName,ParameterValue=peso-app \
  --capabilities CAPABILITY_NAMED_IAM \
  --region us-east-1

# Wait for completion (5-10 minutes)
aws cloudformation wait stack-create-complete \
  --stack-name peso-app-stack \
  --region us-east-1

# Get outputs
aws cloudformation describe-stacks \
  --stack-name peso-app-stack \
  --query 'Stacks[0].Outputs' \
  --output table \
  --region us-east-1
```

### Step 3: Deploy React Frontend

```bash
cd frontend

# Create environment file
cat > .env.production << EOF
REACT_APP_API_URL=https://d111111abcdef8.cloudfront.net/api
REACT_APP_GOOGLE_CLIENT_ID=$GOOGLE_CLIENT_ID
EOF

# Build
npm install
npm run build

# Upload to S3
S3_BUCKET=$(aws cloudformation describe-stacks \
  --stack-name peso-app-stack \
  --query "Stacks[0].Outputs[?OutputKey=='S3BucketName'].OutputValue" \
  --output text \
  --region us-east-1)

aws s3 sync build/ s3://$S3_BUCKET/ --delete --region us-east-1

# Invalidate CloudFront
CLOUDFRONT_ID=$(aws cloudformation describe-stacks \
  --stack-name peso-app-stack \
  --query "Stacks[0].Outputs[?OutputKey=='CloudFrontDistributionId'].OutputValue" \
  --output text \
  --region us-east-1)

aws cloudfront create-invalidation \
  --distribution-id $CLOUDFRONT_ID \
  --paths "/*" \
  --region us-east-1
```

---

## Common Commands

```bash
# View deployment logs
./deploy.sh logs

# Get stack outputs (URLs, IDs, etc)
./deploy.sh outputs

# Delete everything and cleanup
./deploy.sh destroy

# Manual AWS CLI commands
aws cloudformation describe-stacks --stack-name peso-app-stack --region us-east-1
aws ecr list-images --repository-name peso-api --region us-east-1
aws s3 ls s3://peso-app-frontend-prod-*/
```

---

## Troubleshooting

### Stack Creation Failed

```bash
# Check stack events for error details
aws cloudformation describe-stack-events \
  --stack-name peso-app-stack \
  --region us-east-1 \
  --query 'StackEvents[?ResourceStatus==`CREATE_FAILED`]'
```

### Docker Push Failed

```bash
# Verify ECR credentials
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin

# Check repository exists
aws ecr describe-repositories --repository-names peso-api --region us-east-1

# Verify Docker is running
docker ps
```

### Frontend Not Loading

```bash
# Check S3 bucket has files
aws s3 ls s3://peso-app-frontend-prod-XXXXX/

# Check CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id XXXXX \
  --paths "/*" \
  --region us-east-1

# Check browser console for errors (F12)
# Verify API URL in .env.production matches CloudFront domain
```

### App Runner Health Check Failing

```bash
# View App Runner logs
aws logs tail /aws/apprunner/peso-app-api-prod --follow

# Check service status
aws apprunner describe-service \
  --service-arn $(aws apprunner list-services --query 'ServiceSummaryList[0].ServiceArn' --output text) \
  --query 'Service.ServiceStatus'
```

### CORS Errors

Update backend `Startup.cs`:

```csharp
services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", builder =>
    {
        builder.WithOrigins("https://YOUR_CLOUDFRONT_DOMAIN")
               .AllowAnyMethod()
               .AllowAnyHeader()
               .AllowCredentials();
    });
});

app.UseCors("AllowFrontend");
```

Then redeploy:

```bash
docker build -t peso-api:latest backend/
docker tag peso-api:latest $ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/peso-api:latest
docker push $ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/peso-api:latest
```

---

## Architecture Overview

```
┌─────────────────────────────────────┐
│         Users/Browsers              │
└──────────────┬──────────────────────┘
               │ HTTPS
               ▼
┌─────────────────────────────────────┐
│      CloudFront (CDN)               │
│  • Caches static assets             │
│  • Routes /api/* to App Runner      │
│  • Enforces HTTPS                   │
└──────────────┬──────────────────────┘
               │
        ┌──────┴──────┐
        ▼             ▼
   ┌────────────┐ ┌─────────────────┐
   │ S3 Bucket  │ │ App Runner      │
   │ (React)    │ │ (.NET API)      │
   └────────────┘ │ • Auto-scale    │
                  │ • Health checks │
                  │ • SQLite DB     │
                  └─────────────────┘
```

---

## Cost Estimate

| Service | Monthly | Notes |
|---------|---------|-------|
| App Runner | $5-15 | 1 vCPU, 2GB RAM |
| CloudFront | $5-20 | Data transfer |
| S3 | $1-2 | Storage + requests |
| CloudWatch | $2-5 | Logs + monitoring |
| **Total** | **$13-42** | Very affordable! |

---

## What's Deployed

✅ **Frontend**
- React app built and deployed to S3
- Served via CloudFront CDN
- Auto-caching for performance

✅ **Backend**
- .NET Core API running on App Runner
- Auto-scaling based on traffic
- Health monitoring

✅ **Database**
- SQLite stored in container
- Persists between deployments
- Backed up via snapshots (optional)

✅ **Security**
- HTTPS enforced everywhere
- CORS properly configured
- IAM roles with least privilege
- Secrets in SSM Parameter Store

✅ **Monitoring**
- CloudWatch logs for debugging
- Alarms for unhealthy instances
- Performance metrics tracked

---

## Next Steps

1. **Monitor your app**: Check CloudWatch logs and metrics
2. **Setup domain**: Add Route53 custom domain (optional)
3. **Add backups**: Configure RDS or automated snapshots
4. **Performance**: Monitor CloudFront cache hit rate
5. **Scaling**: Adjust App Runner CPU/Memory as needed

---

## Support Resources

- [AWS App Runner Docs](https://docs.aws.amazon.com/apprunner/)
- [CloudFormation Reference](https://docs.aws.amazon.com/cloudformation/)
- [Troubleshooting Guide](./AWS_DEPLOYMENT_GUIDE.md)
- [AWS Support Console](https://console.aws.amazon.com/support/)

Happy deploying! 🚀
