#!/bin/bash

# AWS Deployment Script for Peso App
# This script automates the CloudFormation deployment process

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
STACK_NAME="peso-app-stack"
REGION="${AWS_REGION:-us-east-1}"
ENVIRONMENT="${ENVIRONMENT:-prod}"
APP_NAME="peso-app"
ACCOUNT_ID="${AWS_ACCOUNT_ID:-}"
GOOGLE_CLIENT_ID="${GOOGLE_CLIENT_ID:-}"
DOCKER_IMAGE_URI="${DOCKER_IMAGE_URI:-}"

# Functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check AWS CLI
    if ! command -v aws &> /dev/null; then
        log_error "AWS CLI is not installed"
        exit 1
    fi
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        log_warning "Docker is not installed (required for building Docker image)"
    fi
    
    # Check AWS credentials
    if ! aws sts get-caller-identity &> /dev/null; then
        log_error "AWS credentials not configured"
        exit 1
    fi
    
    ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
    log_success "Prerequisites check passed"
}

# Get or create ECR repository
setup_ecr() {
    local repo_name="peso-api"
    local repo_uri=""
    
    log_info "Setting up ECR repository..."
    
    # Check if repository exists
    if aws ecr describe-repositories --repository-names $repo_name --region $REGION &> /dev/null; then
        log_info "ECR repository already exists"
    else
        log_info "Creating ECR repository..."
        aws ecr create-repository \
            --repository-name $repo_name \
            --region $REGION
    fi
    
    # Get repository URI
    repo_uri=$(aws ecr describe-repositories \
        --repository-names $repo_name \
        --region $REGION \
        --query 'repositories[0].repositoryUri' \
        --output text)
    
    echo $repo_uri
}

# Build and push Docker image
build_and_push_image() {
    local repo_uri=$1
    local image_tag="${repo_uri}:latest"
    
    log_info "Building Docker image..."
    
    if [ ! -f "backend/Dockerfile" ]; then
        log_warning "Dockerfile not found in backend directory"
        create_dockerfile
    fi
    
    # Build image
    docker build -t peso-api:latest backend/
    docker tag peso-api:latest $image_tag
    
    log_info "Logging into ECR..."
    aws ecr get-login-password --region $REGION | docker login --username AWS --password-stdin $repo_uri
    
    log_info "Pushing image to ECR..."
    docker push $image_tag
    
    log_success "Docker image pushed: $image_tag"
    echo $image_tag
}

# Create Dockerfile if it doesn't exist
create_dockerfile() {
    log_info "Creating Dockerfile..."
    
    cat > backend/Dockerfile << 'EOF'
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /app
COPY . .
RUN dotnet publish -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 5000
ENV ASPNETCORE_URLS=http://+:5000
ENV ASPNETCORE_ENVIRONMENT=Production
ENTRYPOINT ["dotnet", "PesoAPI.dll"]
EOF
    
    log_success "Dockerfile created"
}

# Deploy CloudFormation stack
deploy_stack() {
    local docker_image=$1
    
    log_info "Deploying CloudFormation stack..."
    
    if [ -z "$GOOGLE_CLIENT_ID" ]; then
        log_error "GOOGLE_CLIENT_ID environment variable is required"
        exit 1
    fi
    
    # Check if stack exists
    if aws cloudformation describe-stacks --stack-name $STACK_NAME --region $REGION &> /dev/null; then
        log_info "Stack exists, updating..."
        aws cloudformation update-stack \
            --stack-name $STACK_NAME \
            --template-body file://cloudformation.yaml \
            --parameters \
                ParameterKey=GoogleClientId,ParameterValue=$GOOGLE_CLIENT_ID \
                ParameterKey=DockerImageUri,ParameterValue=$docker_image \
                ParameterKey=EnvironmentName,ParameterValue=$ENVIRONMENT \
                ParameterKey=AppName,ParameterValue=$APP_NAME \
            --capabilities CAPABILITY_NAMED_IAM \
            --region $REGION
        
        log_info "Waiting for stack update..."
        aws cloudformation wait stack-update-complete \
            --stack-name $STACK_NAME \
            --region $REGION
    else
        log_info "Creating new stack..."
        aws cloudformation create-stack \
            --stack-name $STACK_NAME \
            --template-body file://cloudformation.yaml \
            --parameters \
                ParameterKey=GoogleClientId,ParameterValue=$GOOGLE_CLIENT_ID \
                ParameterKey=DockerImageUri,ParameterValue=$docker_image \
                ParameterKey=EnvironmentName,ParameterValue=$ENVIRONMENT \
                ParameterKey=AppName,ParameterValue=$APP_NAME \
            --capabilities CAPABILITY_NAMED_IAM \
            --region $REGION
        
        log_info "Waiting for stack creation..."
        aws cloudformation wait stack-create-complete \
            --stack-name $STACK_NAME \
            --region $REGION
    fi
    
    log_success "Stack deployed successfully"
}

# Get stack outputs
get_stack_outputs() {
    log_info "Retrieving stack outputs..."
    
    aws cloudformation describe-stacks \
        --stack-name $STACK_NAME \
        --query 'Stacks[0].Outputs' \
        --region $REGION \
        --output table
}

# Deploy frontend
deploy_frontend() {
    local cloudfront_domain=$1
    
    log_info "Building React frontend..."
    
    cd frontend
    
    # Create .env.production
    log_info "Creating .env.production..."
    cat > .env.production << EOF
REACT_APP_API_URL=https://${cloudfront_domain}/api
REACT_APP_GOOGLE_CLIENT_ID=${GOOGLE_CLIENT_ID}
EOF
    
    # Build
    npm install
    npm run build
    
    # Get S3 bucket name
    local s3_bucket=$(aws cloudformation describe-stacks \
        --stack-name $STACK_NAME \
        --query "Stacks[0].Outputs[?OutputKey=='S3BucketName'].OutputValue" \
        --region $REGION \
        --output text)
    
    log_info "Uploading to S3 bucket: $s3_bucket"
    aws s3 sync build/ s3://$s3_bucket/ \
        --delete \
        --cache-control "public, max-age=31536000" \
        --region $REGION
    
    # Invalidate CloudFront
    local cloudfront_id=$(aws cloudformation describe-stacks \
        --stack-name $STACK_NAME \
        --query "Stacks[0].Outputs[?OutputKey=='CloudFrontDistributionId'].OutputValue" \
        --region $REGION \
        --output text)
    
    log_info "Invalidating CloudFront cache..."
    aws cloudfront create-invalidation \
        --distribution-id $cloudfront_id \
        --paths "/*" \
        --region $REGION
    
    cd ..
    log_success "Frontend deployed"
}

# Show deployment summary
show_summary() {
    log_info "Deployment Summary"
    echo "===================="
    echo "Stack Name: $STACK_NAME"
    echo "Region: $REGION"
    echo "Environment: $ENVIRONMENT"
    echo "Account ID: $ACCOUNT_ID"
    echo ""
    echo "Stack Outputs:"
    get_stack_outputs
}

# Main deployment flow
main() {
    log_info "Starting Peso App deployment to AWS..."
    echo ""
    
    # Check prerequisites
    check_prerequisites
    echo ""
    
    # Setup ECR and build image
    log_info "Step 1: Building Docker image..."
    local ecr_uri=$(setup_ecr)
    DOCKER_IMAGE_URI=$(build_and_push_image $ecr_uri)
    echo ""
    
    # Deploy CloudFormation
    log_info "Step 2: Deploying infrastructure..."
    deploy_stack $DOCKER_IMAGE_URI
    echo ""
    
    # Get outputs for frontend
    log_info "Step 3: Deploying frontend..."
    local frontend_url=$(aws cloudformation describe-stacks \
        --stack-name $STACK_NAME \
        --query "Stacks[0].Outputs[?OutputKey=='FrontendUrl'].OutputValue" \
        --region $REGION \
        --output text)
    
    local cloudfront_domain=$(echo $frontend_url | sed 's/https:\/\///' | sed 's/\///')
    
    deploy_frontend $cloudfront_domain
    echo ""
    
    # Show summary
    show_summary
    echo ""
    log_success "Deployment completed!"
    echo ""
    echo "Access your application at:"
    echo "Frontend: $frontend_url"
}

# Parse command line arguments
case "${1:-deploy}" in
    deploy)
        main
        ;;
    destroy)
        log_warning "This will delete all resources including the CloudFormation stack"
        read -p "Are you sure? (y/N) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            log_info "Deleting stack..."
            aws cloudformation delete-stack \
                --stack-name $STACK_NAME \
                --region $REGION
            
            log_info "Waiting for stack deletion..."
            aws cloudformation wait stack-delete-complete \
                --stack-name $STACK_NAME \
                --region $REGION
            
            log_success "Stack deleted"
        fi
        ;;
    logs)
        log_info "Showing App Runner logs..."
        aws logs tail /aws/apprunner/${APP_NAME}-api-${ENVIRONMENT} --follow
        ;;
    outputs)
        get_stack_outputs
        ;;
    *)
        echo "Usage: $0 {deploy|destroy|logs|outputs}"
        echo ""
        echo "Commands:"
        echo "  deploy  - Deploy/update the entire stack (default)"
        echo "  destroy - Delete the CloudFormation stack and all resources"
        echo "  logs    - Show real-time App Runner logs"
        echo "  outputs - Display stack outputs"
        echo ""
        echo "Environment Variables:"
        echo "  AWS_REGION         - AWS region (default: us-east-1)"
        echo "  GOOGLE_CLIENT_ID   - Google OAuth Client ID (required)"
        echo "  ENVIRONMENT        - Environment name (default: prod)"
        echo "  AWS_ACCOUNT_ID     - AWS Account ID (auto-detected if not set)"
        exit 1
        ;;
esac
