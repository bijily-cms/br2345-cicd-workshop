# Platform Advocates CI/CD Workshop

A hands-on workshop where you'll deploy Node.js service into a infinity (AS24 EKS) application with full CI/CD pipeline.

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

## Pre-Workshop Setup

### 1. Repository Setup
```bash
# Clone the workshop repository with your initials
git clone git@github.com:Scout24/platform-advocates-cicd-workshop.git [your-initials]-cicd-workshop
cd [your-initials]-cicd-workshop

# Switch to the starting branch (minimal setup)
git checkout workshop-start

# Set your unique service name in parameters.sh
export SERVICE="[your-initials]-cicd-workshop"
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
# Uuse scloud if available
scloud account login as24-playground AdminAccess
```

## Workshop Structure (2 Hours)

### Phase 1: Understanding the Foundation (20 min)
**"What Are We Building?"**

#### Step 1: Explore Current State (5 min)
- Examine the basic Node.js service on `master` branch
- Test the application locally
- Identify what's missing for production deployment

#### Step 2: Compare with Target (10 min)
- Explore the `complete` branch to see the end goal
- Understand the CI/CD components you'll build
- Identify the gaps between current and target state

#### Step 3: Set Up Your Environment (5 min)
- Configure personalized service name
- Set up AWS authentication
- Prepare development environment

### Phase 2: Infrastructure as Code (45 min)
**"Building Your Deployment Foundation"**

#### Step 4: Create CDK Structure (15 min)
- Set up CDK project structure (`deploy/` directory)
- Create ECR repository stack for Docker images
- Understand AWS CDK patterns and constructs

#### Step 5: Build Service Infrastructure (20 min)
- Create service deployment stack using InfinityService
- Configure container specifications and health checks
- Set up load balancer and networking

#### Step 6: Deploy ECR Repository (10 min)
- Deploy ECR stack to AWS
- Test ECR authentication and access
- Understand infrastructure dependencies

### Phase 3: Containerization & Build Process (35 min)
**"Packaging Your Application"**

#### Step 7: Create Dockerfile (15 min)
- Build multi-stage Docker image
- Optimize for security and size
- Test local Docker build process

#### Step 8: Build Automation Scripts (10 min)
- Create build scripts for CI/CD process
- Implement Docker image building and pushing
- Test local build workflow

#### Step 9: Deploy Your Service (10 min)
- Push Docker image to ECR
- Deploy service stack to AWS
- Verify service is running in production

### Phase 4: CI/CD Pipeline (35 min)
**"Automating Everything"**

#### Step 10: Create GitHub Actions Workflow (20 min)
- Set up CI/CD workflow file
- Configure automated testing pipeline
- Implement build and deployment stages

#### Step 11: Configure AWS Authentication (10 min)
- Set up OIDC for GitHub Actions
- Configure AWS IAM roles and permissions
- Test automated deployment process

#### Step 12: End-to-End Testing (5 min)
- Trigger pipeline via git push
- Monitor deployment in GitHub Actions
- Verify automated deployment works

### Phase 5: Verification & Wrap-up (15 min)
**"Seeing It All Work"**

#### Step 13: Test Complete Pipeline (10 min)
- Make a code change and push to trigger CI/CD
- Monitor the full automated deployment process
- Verify your service updates automatically

#### Step 14: Compare with Target (5 min)
- Compare your `master` branch with `complete` branch
- Celebrate your CI/CD pipeline achievement
- Plan next steps and cleanup
````markdown
## Quick Start Commands

### During Workshop
```bash
# Build and test locally
yarn test:ci
yarn test:ci -u # To update snaphosts after renaming services & cdk changes

# Build locally
./src/build.sh

### Troubleshooting
```bash
# Bootstrap the account (if needed)
npx cdk bootstrap <aws://ACCOUNT_ID/AWS_REGION>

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
npx cdk destroy ${SERVICE}-service
npx cdk destroy ${SERVICE}-ecr

```

### Next Steps
- **Advanced Features**: Add some datadog monitors or changes widgets
- **Integration Tests**: Add comprehensive test suites
- **Security**: Implement security scanning and compliance checks

### Support Resources
- **Platform Onboarding Slack**: #platform-advocates-tech-onboarding-support
- **Documentation**: [AS24 Platform Docs](https://docs.services.as24.tech/products/github/actions/overview/)
- **Custom actions**: [as24 actions library](https://github.com/AutoScout24/as24-gh-actions-library)

## Files You'll change or create During Workshop

```
workshop-[initials]/
├── deploy/
│   ├── lib/
│   │   └── github-actions-roles.ts
│   └── bin/
│       └── index.ts
├── scripts/
│   ├── deploy-gh-action-roles.sh
│   └── parameters.sh
├── .github/
│   └── workflows/
│       ├── ci.yaml
│       ├── cd.yaml
│       └── bootstrap.yaml
└── README.md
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
