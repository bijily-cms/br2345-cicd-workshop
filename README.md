# Platform Advocates CI/CD Workshop

A hands-on workshop where you'll deploy Node.js service into infinity (AS24 EKS) application with full CI/CD pipeline.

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

### Environment Setup Checklist
Before starting the workshop, ensure you have:

```bash
# ✅ Required Tools Check
node --version    # Should be 18+ 
yarn --version    # Should be 1.22+
aws --version     # AWS CLI v2
git --version     # Any recent version
docker --version  # Optional for local testing

# ✅ Access Check  
aws sts get-caller-identity  # Should show AS24 playground account
gh auth status              # Should show GitHub access
```

### 1. Repository Setup
```bash
# Clone the workshop repository with your initials
git clone git@github.com:AutoScout24/platform-advocates-cicd-workshop.git [your-initials]-cicd-workshop
cd [your-initials]-cicd-workshop

# Switch to the starting branch (minimal setup)
git checkout workshop-start

# Create your own branch to track progress
git checkout -b workshop-progress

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
# Use scloud if available
scloud account login as24-playground AdminAccess
```

## Workshop Structure (2.5-3 Hours Realistic)

> **Note**: While designed for 2 hours, first-time participants typically need 2.5-3 hours to complete all steps with understanding.

### Phase 1: Understanding the Foundation (20 min)
**"What Are We Building?"**

#### Step 1: Explore Current State (5 min)
- Examine the basic Node.js service structure
- Test the application locally with `yarn start`
- Open `src/app.ts` to see the Express application
- Check the health endpoint: `curl http://localhost:3000/diagnostics/heartbeat`

#### Step 2: Compare with Target (10 min)
- Explore the existing `deploy` directory structure
- Look at `deploy/lib/service.ts` to understand InfinityService
- Review `scripts/parameters.sh` for configuration
- Identify missing CI/CD components

#### Step 3: Personalize Your Service (5 min)
Edit `scripts/parameters.sh` - **Important**: Use YOUR initials consistently:
```bash
export SERVICE="[your-initials]-cicd-workshop"
export REPOSITORY="[your-initials]-cicd-workshop"
# Example: If your name is John Doe:
# export SERVICE="jd-cicd-workshop" 
# export REPOSITORY="jd-cicd-workshop"
```

**Note**: This naming convention prevents conflicts between workshop participants.

### Phase 2: Infrastructure as Code (45 min)
**"Building Your Deployment Foundation"**

#### Step 4: Create GitHub Actions IAM Roles (15 min)
Create `deploy/lib/github-action-roles.ts`:

````typescript
import { Stack, StackProps, CfnOutput } from 'aws-cdk-lib'
import { Construct } from 'constructs'
import {
  GithubActionsBuildRole,
  GithubActionsDeployRole,
} from '@autoscout24/aws-cdk'
export type ServiceProps = {
  serviceName: string
  repoName: string
}
export type GitHubActionRolesStruct = {
  BuildRole: GithubActionsBuildRole
  DeployRole: GithubActionsDeployRole
}
export class GitHubActionRoles extends Stack {
  public readonly buildRole: GithubActionsBuildRole
  public readonly deployRole: GithubActionsDeployRole
  constructor(app: Construct, id: string, props: StackProps & ServiceProps) {
    super(app, id, props)
    // Create the build and deploy roles used by the Github Actions
    this.buildRole = new GithubActionsBuildRole(
      this,
      `${props.repoName}-build-role`,
      {
        repoName: props.repoName,
      },
    )
    this.deployRole = new GithubActionsDeployRole(
      this,
      `${props.repoName}-deploy-role`,
      {
        repoName: props.repoName,
      },
    )
    new CfnOutput(this, 'BuildRoleARN', { value: this.buildRole.role.roleArn })
    new CfnOutput(this, 'DeployRoleARN', {
      value: this.deployRole.role.roleArn,
    })
  }
}
````

#### Step 5: Deploy GitHub Actions Roles (10 min)

**First, integrate the GitHub Actions roles into your CDK app:**

1. Update `deploy/bin/index.ts` to add the GitHub Actions roles import and instantiation:

```typescript
import { App, ContainerImage, ServiceECRStack } from '@autoscout24/aws-cdk'
import { Service } from '../lib/service'
import { GitHubActionRoles } from '../lib/github-action-roles'  // Add this import

const app = new App({
  metadata: {
    segment: 'developer',
    team: 'as24-platform-advocates',
  },
})

const serviceName = 'pad-cicd-workshop'
const repoName = 'platform-advocates-cicd-workshop'
const dockerTag = app.node.tryGetContext('dockerTag')

if (!dockerTag) {
  throw new Error('dockerTag is required. Please provide it in the context.')
}

const account = app.node.tryGetContext('awsAccount') || '347998200077'
const region = app.node.tryGetContext('awsRegion') || 'eu-west-1'
const env = { account, region }

// Add this section - Instantiate the GitHubActionRoles
export const gitHubActionRoles = new GitHubActionRoles(
  app,
  repoName + '-gh-action-roles',
  {
    env,
    serviceName,
    repoName,
  },
)

// Add this line - Build role ARN for ECR permissions
const buildRoleArn = `arn:aws:iam::${account}:role/GithubActionsRole-Build-${repoName}`

export const ecr = new ServiceECRStack(app, `${serviceName}-ecr`, {
  env,
  serviceName,
  buildRoleArn,  // Add this parameter
})

// ...existing service code...
```

2. Create `scripts/deploy-gh-action-roles.sh`:

```shell
#!/usr/bin/env bash

set -euo pipefail
MYDIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
source "$MYDIR/parameters.sh"
cd "$MYDIR/.."

yarn --cwd deploy install --frozen-lockfile
yarn --cwd deploy cdk deploy --strict --require-approval never --context dockerTag="${DOCKER_TAG}" --exclusively ${REPOSITORY}-gh-action-roles
```

3. Deploy the GitHub Actions roles:
```bash
chmod +x scripts/deploy-gh-action-roles.sh
./scripts/deploy-gh-action-roles.sh
```


#### Step 6: Verify Role Creation (5 min)
- Check AWS IAM console for role existence
- Ensure proper permissions are attached

### Phase 3: Containerization & Build Process (35 min)
**"Packaging Your Application"**

#### Step 7: Create Dockerfile (10 min)

**Create a production-ready multi-stage Dockerfile:**

Create `Dockerfile` in the root directory:

```dockerfile
# Build stage
FROM node:22-alpine AS builder
WORKDIR /app

# Copy package files
COPY package*.json yarn.lock ./
RUN yarn install --frozen-lockfile

# Copy source code and build
COPY . .
RUN yarn build

# Production stage
FROM as24/al23/node20:latest
WORKDIR /app

# Copy package files and install production deps only
COPY package*.json yarn.lock ./
RUN yarn install --frozen-lockfile --production

# Copy built application
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/src ./src

# Expose port and set user
EXPOSE 3000
USER node

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/diagnostics/heartbeat || exit 1

CMD ["node", "dist/index.js"]
```

**Test locally:**
```bash
docker build -t workshop-app .
docker run -p 3000:3000 workshop-app
# Test: curl http://localhost:3000/diagnostics/heartbeat
```

**Understanding:** Multi-stage builds keep images small and secure by separating build tools from runtime.

#### Step 8: Create Build Scripts (15 min)

**Check your existing build script:**

Look at `scripts/build.sh` - it should already exist. Let's examine it:

```bash
cat scripts/build.sh
```

**If missing, create `scripts/build.sh`:**

```bash
#!/usr/bin/env bash
set -euo pipefail

MYDIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
source "$MYDIR/parameters.sh"

echo "Building Docker image for $SERVICE..."

# Build the Docker image
docker build \
  --tag "$ECR_REPOSITORY:$DOCKER_TAG" \
  --tag "$ECR_REPOSITORY:latest" \
  .

echo "✅ Built image: $ECR_REPOSITORY:$DOCKER_TAG"
```

**Create `scripts/publish.sh` for pushing to ECR:**

```bash
#!/usr/bin/env bash
set -euo pipefail

MYDIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
source "$MYDIR/parameters.sh"

echo "Publishing Docker image to ECR..."

# Login to ECR
aws ecr get-login-password --region "$AWS_REGION" | \
  docker login --username AWS --password-stdin "$ECR_REPOSITORY"

# Push both tags
docker push "$ECR_REPOSITORY:$DOCKER_TAG"
docker push "$ECR_REPOSITORY:latest"

echo "✅ Published: $ECR_REPOSITORY:$DOCKER_TAG"
```

**Make scripts executable and test:**
```bash
chmod +x scripts/build.sh scripts/publish.sh
./scripts/build.sh
```

**Understanding:** These scripts automate Docker builds and ECR publishing for both local and CI/CD use.

#### Step 9: Deploy ECR and Service (10 min)

**Deploy the ECR repository first:**

```bash
./scripts/deploy-ecr.sh
```

**Build and push your first image:**

```bash
# Build locally and push to ECR
./scripts/build.sh
./scripts/publish.sh
```

**Deploy the service:**

```bash
./scripts/deploy.sh
```

**Verify deployment:**
- Check AWS ECS console for running service
- Get the service URL from CDK outputs
- Test the health endpoint on the deployed service

**Understanding:** We deploy ECR first, then push images, then deploy the service that references those images.

### Phase 4: CI/CD Pipeline (35 min)
**"Automating Everything"**

#### Step 10: Create Basic CI Workflow (8 min)

**Start with a simple CI workflow that you can test immediately:**

1. Create `.github/workflows/ci.yaml` with basic structure:

```yaml
name: Continuous Integration

on:
  pull_request:
  push:
    branches: [main, master]
  workflow_dispatch:

jobs:
  test:
    name: Test Build
    runs-on: as24-base-arm
    steps:
      - uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '22'
      - name: Install dependencies
        run: yarn install
      - name: Run tests
        run: yarn test:ci
      - name: Build app
        run: yarn build
```

2. **Test it now:**
   - Commit and push: `git add . && git commit -m "Add basic CI" && git push`
   - Go to GitHub Actions tab and watch it run
   - **Understanding:** This workflow runs on every push and tests your basic Node.js application

#### Step 11: Add AWS Authentication (4 min)

**Add AWS credentials to your CI workflow:**

```yaml
name: Continuous Integration

on:
  pull_request:
  push:
    branches: [main, master]
  workflow_dispatch:

# Add these new sections
permissions:
  id-token: write
  contents: write

env:
  AWS_ACCOUNT_ID: 347998200077
  AWS_REGION: eu-west-1

jobs:
  test:
    name: Test Build
    runs-on: as24-base-arm
    steps:
      - uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '22'
      
      # Add AWS authentication
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::${{ env.AWS_ACCOUNT_ID }}:role/GithubActionsRole-Build-${{ github.event.repository.name }}
          aws-region: ${{ env.AWS_REGION }}
      
      - name: Install dependencies
        run: yarn install
      - name: Run tests
        run: yarn test:ci
      - name: Build app
        run: yarn build
      
      # Test AWS connection
      - name: Test AWS connection
        run: aws sts get-caller-identity
```

**Test:** Push and verify AWS authentication works in the GitHub Actions logs.

#### Step 12: Add CDK Build Job (4 min)

**Add a separate job for building CDK infrastructure:**

```yaml
# Add this new job to your existing ci.yaml (after the test job)
  BuildCDK:
    name: Building CDK
    runs-on: as24-docker-arm
    steps:
      - uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '22'
      - name: Install Yarn
        run: npm -g install yarn
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::${{ env.AWS_ACCOUNT_ID }}:role/GithubActionsRole-Build-${{ github.event.repository.name }}
          aws-region: ${{ env.AWS_REGION }}
      - name: Synth CDK
        run: scripts/synth.sh
      - name: List CDK output
        run: ls -la deploy/cdk.out/
```

**Test:** Push and watch both jobs run in parallel. Check that CDK synthesis creates the expected files.

#### Step 13: Add Docker Build (4 min)

**Add Docker building capability:**

```yaml
# Update your test job to include Docker steps
  test:
    name: Test and Build
    runs-on: as24-docker-arm  # Change to docker runner
    steps:
      # ... existing steps ...
      
      # Add these Docker steps after your existing steps
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3
      
      - name: Build Docker Image (test only)
        run: |
          docker build -t test-image .
          docker images | grep test-image
```

**Test:** Push and verify Docker image builds successfully. **Understanding:** This builds your Docker image but doesn't push it anywhere yet.

#### Step 14: Create Deployment Workflow (5 min)

**Create a separate workflow for deployments:**

Create `.github/workflows/cd.yaml`:

```yaml
name: Continuous Delivery

on:
  workflow_call:
    inputs:
      version:
        required: true
        type: string
  workflow_dispatch:
    inputs:
      version:
        description: 'Version to deploy'
        required: true
        type: string

permissions:
  id-token: write
  contents: write

env:
  AWS_ACCOUNT_ID: 347998200077
  AWS_REGION: eu-west-1
  VERSION: ${{ inputs.version }}

jobs:
  Deploy:
    runs-on: as24-docker-arm
    steps:
      - uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '22'
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::${{ env.AWS_ACCOUNT_ID }}:role/GithubActionsRole-Deploy-${{ github.event.repository.name }}
          aws-region: ${{ env.AWS_REGION }}
      - name: Test deployment connection
        run: |
          echo "Would deploy version: ${{ env.VERSION }}"
          aws sts get-caller-identity
```

**Test:** Manually trigger this workflow from GitHub Actions UI with version "1.0.0". **Understanding:** This workflow can be called by other workflows or manually triggered.

#### Step 15: Connect CI to CD (5 min)

**Update your CI workflow to trigger CD on successful builds:**

Add this job to your `ci.yaml`:

```yaml
  # Add version generation
env:
  VERSION: "${{ github.run_number }}-${{ github.run_attempt }}"
  # ... existing env vars ...

# Add this job at the end of ci.yaml
  DeployOnSuccess:
    if: github.ref == 'refs/heads/master' && github.event_name == 'push'
    needs: [test, BuildCDK]
    uses: ./.github/workflows/cd.yaml
    secrets: inherit
    with:
      version: ${{ github.run_number }}-${{ github.run_attempt }}
```

**Test:** Push to master branch and watch the complete pipeline: CI → CD. **Understanding:** Only successful builds on master trigger deployment.

#### Step 16: Add Slack Notifications (Optional - 2 min)

**Create `.github/workflows/slack-notification.yaml`:**

```yaml
name: Send Slack Notifications
on:
  workflow_call:
    inputs:
      failed:
        type: string
        required: true

jobs:
  on-failure:
    runs-on: as24-base
    if: ${{ inputs.failed == 'true' }}
    steps:
      - name: Send Slack Notification
        run: echo "Would send Slack notification about failure"
        # Real Slack integration would go here
```

**Understanding:** This is a reusable workflow that other workflows can call when they fail.

### Phase 5: Verification & Wrap-up (15 min)
**"Seeing It All Work"**

#### Step 17: Test Complete Pipeline (10 min)
- Make a code change and push to trigger CI/CD
- Monitor the full automated deployment process
- Verify your service updates automatically

#### Step 18: Compare with Target (5 min)
- Compare your `master` branch with `complete` branch
- Celebrate your CI/CD pipeline achievement
- Plan next steps and cleanup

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
yarn test:ci -u # To update snapshots after renaming services & cdk changes

# Build locally  
./scripts/build.sh

# Check CDK diff before deploying
cd deploy && yarn cdk diff

# Deploy individual stacks
./scripts/deploy-ecr.sh          # ECR repository
./scripts/deploy-gh-action-roles.sh  # GitHub Actions roles  
./scripts/deploy.sh              # Main service
```

## Troubleshooting Guide

### 🚨 Common Issues & Solutions

#### "Role not found" or "Access Denied" 
```bash
# Check AWS authentication
aws sts get-caller-identity

# Ensure you're in the playground account
# Account ID should be: 347998200077

# Re-authenticate if needed
scloud account login as24-playground AdminAccess
```

#### "Repository does not exist" in ECR
```bash
# Deploy ECR first before building images
./scripts/deploy-ecr.sh

# Then build and push
./scripts/build.sh
./scripts/publish.sh
```

#### "Docker command not found"
```bash
# Install Docker (macOS)
brew install --cask docker

# Or skip local Docker testing
# The CI/CD pipeline will build images for you
```

#### GitHub Actions failing with "unauthorized"
```bash
# Ensure GitHub Actions roles are deployed
./scripts/deploy-gh-action-roles.sh

# Check role ARNs in AWS IAM console
# Should see: GithubActionsRole-Build-[repo-name]
#            GithubActionsRole-Deploy-[repo-name]
```

#### "yarn install" fails
```bash
# Clear cache and reinstall
rm -rf node_modules yarn.lock
yarn install

# For deploy directory
cd deploy
rm -rf node_modules yarn.lock  
yarn install
```

#### CDK bootstrap required
```bash
# Bootstrap CDK in the playground account
cd deploy
yarn cdk bootstrap aws://347998200077/eu-west-1
```

#### Service won't start locally
```bash
# Check if port 3000 is already in use
lsof -ti:3000

# Kill process if needed
kill -9 $(lsof -ti:3000)

# Try starting again
yarn start
```

### 📞 Getting Help

**During Workshop:**
- Raise your hand or ask in chat
- Check the troubleshooting section above
- Compare your code with the `complete` branch

**After Workshop:**
- **Slack**: #platform-advocates-tech-onboarding-support  
- **Documentation**: [AS24 Platform Docs](https://docs.services.as24.tech/products/github/actions/overview/)
- **Actions Library**: [AS24 GitHub Actions](https://github.com/AutoScout24/as24-gh-actions-library)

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

## Files You'll Create During Workshop

```
workshop-[initials]/
├── Dockerfile                           # Step 7 - Multi-stage container
├── deploy/
│   ├── lib/
│   │   └── github-action-roles.ts      # Step 4 - IAM roles for CI/CD
│   └── bin/
│       └── index.ts                    # Step 5 - Updated with roles
├── scripts/
│   ├── deploy-gh-action-roles.sh       # Step 5 - Deploy IAM roles
│   ├── build.sh                        # Step 8 - Docker build (if missing)
│   ├── publish.sh                      # Step 8 - ECR push (if missing)
│   └── parameters.sh                   # Step 3 - Personalized config
└── .github/
    └── workflows/
        ├── ci.yaml                     # Steps 10-15 - CI pipeline
        ├── cd.yaml                     # Step 14 - CD pipeline  
        └── slack-notification.yaml     # Step 16 - Notifications
```

**Expected outcome**: A complete, working CI/CD pipeline that builds, tests, and deploys your service automatically on every push to master.

## Learning Objectives

By completing this workshop, you will:
- 🎯 **Understand Infrastructure as Code**: Write and deploy AWS resources using CDK
- 🎯 **Master Docker containerization**: Build production-ready multi-stage images  
- 🎯 **Build incremental CI/CD pipelines**: Start simple, add complexity step-by-step
- 🎯 **Deploy to AS24 infrastructure**: Use InfinityService for real production deployments
- 🎯 **Implement security patterns**: Use OIDC for passwordless AWS authentication
- 🎯 **Debug deployment issues**: Understand common problems and solutions
- 🎯 **Follow AS24 best practices**: Use approved runners, actions, and patterns

**Key Skills Gained:**
- Writing GitHub Actions workflows that scale
- Managing AWS resources with TypeScript CDK
- Building secure container images
- Understanding the full software delivery lifecycle
- Troubleshooting CI/CD pipeline failures

---

**Workshop Duration**: 2.5-3 hours (realistic estimate)  
**Difficulty Level**: Intermediate  
**Prerequisites**: Basic knowledge of Node.js, Git, and AWS concepts
**Best for**: Engineers new to CI/CD or wanting to learn AS24-specific patterns
``````
