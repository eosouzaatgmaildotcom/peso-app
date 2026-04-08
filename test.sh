#!/bin/bash

# Test Runner Script for Peso App
# Runs all tests for frontend and backend

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Show usage
show_usage() {
    cat << EOF
Usage: ./test.sh [command]

Commands:
  frontend          Run frontend tests in watch mode
  frontend:ci       Run frontend tests for CI (non-interactive)
  frontend:coverage Run frontend tests with coverage report
  backend           Run backend tests
  backend:watch     Run backend tests in watch mode
  backend:coverage  Run backend tests with coverage
  all               Run all tests (frontend + backend)
  coverage          Generate coverage reports for all projects
  help              Show this help message

Examples:
  ./test.sh frontend          # Watch frontend tests
  ./test.sh backend           # Run backend tests once
  ./test.sh all               # Run all tests
  ./test.sh coverage          # Generate coverage reports
EOF
}

# Frontend tests
run_frontend_tests() {
    log_info "Running frontend tests..."
    cd frontend
    npm test
    cd ..
}

run_frontend_ci() {
    log_info "Running frontend tests (CI mode)..."
    cd frontend
    npm run test:ci
    cd ..
}

run_frontend_coverage() {
    log_info "Running frontend tests with coverage..."
    cd frontend
    npm run test:coverage
    log_success "Frontend coverage report generated: ${GREEN}frontend/coverage/lcov-report/index.html${NC}"
    cd ..
}

# Backend tests
run_backend_tests() {
    log_info "Running backend tests..."
    cd backend
    dotnet test --configuration Release
    cd ..
}

run_backend_watch() {
    log_info "Running backend tests in watch mode..."
    cd backend
    dotnet watch test
    cd ..
}

run_backend_coverage() {
    log_info "Running backend tests with coverage..."
    cd backend
    dotnet test /p:CollectCoverage=true /p:CoverageFormat=lcov
    log_success "Backend coverage report generated: ${GREEN}backend/coverage.lcov${NC}"
    cd ..
}

# All tests
run_all_tests() {
    log_info "Running all tests..."
    
    # Frontend CI mode (non-blocking)
    log_info "Testing frontend..."
    cd frontend
    npm run test:ci
    frontend_result=$?
    cd ..
    
    if [ $frontend_result -ne 0 ]; then
        log_error "Frontend tests failed!"
        return 1
    fi
    log_success "Frontend tests passed!"
    
    # Backend tests
    log_info "Testing backend..."
    cd backend
    dotnet test --configuration Release
    backend_result=$?
    cd ..
    
    if [ $backend_result -ne 0 ]; then
        log_error "Backend tests failed!"
        return 1
    fi
    log_success "Backend tests passed!"
}

# Generate all coverage
run_coverage() {
    log_info "Generating coverage reports..."
    
    # Frontend coverage
    log_info "Frontend coverage..."
    cd frontend
    npm run test:coverage
    frontend_coverage=$?
    cd ..
    
    # Backend coverage
    log_info "Backend coverage..."
    cd backend
    dotnet test /p:CollectCoverage=true /p:CoverageFormat=lcov
    backend_coverage=$?
    cd ..
    
    if [ $frontend_coverage -eq 0 ] && [ $backend_coverage -eq 0 ]; then
        log_success "Coverage reports generated successfully!"
        echo ""
        echo "Coverage reports:"
        if [ -f "frontend/coverage/lcov-report/index.html" ]; then
            echo "  Frontend: file://$(pwd)/frontend/coverage/lcov-report/index.html"
        fi
        if [ -f "backend/coverage.lcov" ]; then
            echo "  Backend:  file://$(pwd)/backend/coverage.lcov"
        fi
    else
        log_error "Failed to generate some coverage reports"
        return 1
    fi
}

# Main logic
case "${1:-help}" in
    frontend)
        run_frontend_tests
        ;;
    frontend:ci)
        run_frontend_ci
        ;;
    frontend:coverage)
        run_frontend_coverage
        ;;
    backend)
        run_backend_tests
        ;;
    backend:watch)
        run_backend_watch
        ;;
    backend:coverage)
        run_backend_coverage
        ;;
    all)
        run_all_tests
        ;;
    coverage)
        run_coverage
        ;;
    help|--help|-h)
        show_usage
        ;;
    *)
        log_error "Unknown command: $1"
        echo ""
        show_usage
        exit 1
        ;;
esac

exit 0
