# Platform Advocates CI/CD Workshop

A hands-on workshop where you'll transform a basic Node.js service into a production-ready application with full CI/CD pipeline in 2 hours.

## What You'll Build

By the end of this workshop, you'll have:
- ✅ Infrastructure as Code with AWS CDK
- ✅ Containerized application with Docker
- ✅ ECR repository for Docker images  
- ✅ Automated CI/CD pipeline with GitHub Actions
- ✅ Production-ready service deployment on AWS

## Prerequisites

### Required Access
- **GitHub Access**: AS24 GitHub organization access to clone repository and use runners
- **AWS Access**: Admin access to Playground account for resource deployment
- **FASt Access**: Required for building CDK code and deploying GitHub Actions roles

### Required Tools
- **Node.js & Yarn**: For building CDK code and managing dependencies
- **AWS CLI & scloud**: For AWS authentication and resource management
- **Git**: Version control and repository management
- **Docker**: For containerization (optional for local testing)
- **IDE**: VSCode recommended, or any IDE of your choice

## Pre-Workshop Setup (Complete 1 Week Before)

### 1. Repository Setup
```bash
# Clone the workshop repository with your initials
git clone git@github.com:Scout24/platform-advocates-cicd-workshop.git workshop-[your-initials]
cd workshop-[your-initials]

# Switch to the starting branch (minimal setup)
git checkout workshop-start

# Set your unique service name
export SERVICE_NAME="pad-cicd-workshop-$(whoami)"
echo "export SERVICE_NAME=$SERVICE_NAME" >> ~/.bashrc
```

### 2. Install Dependencies
```bash
yarn install
```

### 3. Verify Setup
```bash
# Test the basic application
yarn start
# Should see: "Service running on http://localhost:3000"

# Test health endpoint
curl http://localhost:3000/diagnostics/heartbeat
# Should return: {"status":"ok"}
```

### 4. AWS Authentication
```bash
# Configure AWS CLI with playground account
aws configure
# or use scloud if available
scloud login
```

## Workshop Structure (2 Hours)

### Phase 1: Understanding the Foundation (20 min)
- Explore the current application state
- Compare with the target architecture (master branch)
- Set up personalized service configuration

### Phase 2: Infrastructure as Code (45 min)
- Create ECR repository with CDK
- Build service deployment infrastructure
- Understand AWS CDK patterns and best practices

### Phase 3: Containerization & Build Process (35 min)
- Create optimized Dockerfile with multi-stage builds
- Build automation scripts
- Integrate with AWS ECR

### Phase 4: CI/CD Pipeline (35 min)
- Set up GitHub Actions workflow
- Configure AWS authentication for CI/CD
- Implement automated testing and deployment

### Phase 5: Testing & Verification (15 min)
- Deploy your service to AWS
- Verify end-to-end functionality
- Test the complete CI/CD pipeline

## Quick Start Commands

### During Workshop
```bash
# Build and test locally
yarn build
yarn test

# Build Docker image
docker build -t $SERVICE_NAME:latest .

# Deploy infrastructure
./scripts/deploy-ecr.sh
npx cdk deploy ${SERVICE_NAME}-service --require-approval never

# Check deployment status
aws cloudformation describe-stacks --stack-name ${SERVICE_NAME}-service
```

### Troubleshooting
```bash
# CDK Bootstrap (if needed)
npx cdk bootstrap

# Check Docker daemon
docker --version
docker ps

# Verify AWS access
aws sts get-caller-identity

# Check ECR repository
aws ecr describe-repositories --repository-names $SERVICE_NAME
```

## Architecture Overview

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Developer     │    │   GitHub Actions │    │      AWS        │
│                 │    │                  │    │                 │
│ ┌─────────────┐ │    │ ┌──────────────┐ │    │ ┌─────────────┐ │
│ │ Git Push    │ ├────┤ │ CI Pipeline  │ ├────┤ │ ECR/IAM/ELB │ │
│ └─────────────┘ │    │ │ - Test       │ │    │ └─────────────┘ │
│                 │    │ │ - Build      │ │    │                 │
│ ┌─────────────┐ │    │ │ - Publish    │ │    │ ┌─────────────┐ │
│ │ Local Dev   │ │    │ └──────────────┘ │    │ │   Service   │ │
│ └─────────────┘ │    │                  │    │ │Infinity/EKS │ │
└─────────────────┘    │ ┌──────────────┐ │    │ └─────────────┘ │
                       │ │ CD Pipeline  │ │    │                 │
                       │ │ - CDK Deploy │ ├────┤ ┌─────────────┐ │
                       │ └──────────────┘ │    │ │Custom Runner| |
                       │                  │    | |Infinity/EKS | |
                       └──────────────────┘    │ └─────────────┘ │
                                               └─────────────────┘
```

## Post-Workshop

### Cleanup Resources
```bash
# Clean up AWS resources to avoid charges
npx cdk destroy ${SERVICE_NAME}-service
npx cdk destroy ${SERVICE_NAME}-ecr

# Verify cleanup
aws cloudformation list-stacks --stack-status-filter DELETE_COMPLETE
```

### Next Steps
- **Advanced Features**: Implement blue-green deployments, add monitoring
- **Multiple Environments**: Set up dev/staging/production pipelines  
- **Integration Tests**: Add comprehensive test suites
- **Security**: Implement security scanning and compliance checks

### Support Resources
- **Workshop Slack**: #cicd-workshop channel
- **AWS Console**: https://console.aws.amazon.com
- **Documentation**: Internal AS24 CI/CD guidelines
- **GitHub Actions Logs**: Check your repository's Actions tab

## Files You'll Create During Workshop

```
workshop-[initials]/
├── deploy/
│   ├── lib/
│   │   ├── ecr-stack.ts
│   │   └── service-stack.ts
│   └── app.ts
├── scripts/
│   ├── build.sh
│   ├── deploy-ecr.sh
│   └── parameters.sh
├── .github/
│   └── workflows/
│       └── ci-cd.yml
├── Dockerfile
├── .dockerignore
└── README.md (updated)
```

## Learning Objectives

By completing this workshop, you will:
- 🎯 Understand Infrastructure as Code principles with AWS CDK
- 🎯 Master containerization best practices with Docker
- 🎯 Build automated CI/CD pipelines with GitHub Actions
- 🎯 Deploy scalable services on AWS using InfinityService
- 🎯 Implement proper AWS security patterns for CI/CD
- 🎯 Debug and troubleshoot deployment issues

---

**Workshop Duration**: 2 hours  
**Difficulty Level**: Intermediate  
**Prerequisites**: Basic knowledge of Node.js, Git, and AWS concepts
