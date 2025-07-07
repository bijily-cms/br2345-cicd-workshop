# Platform Advocates CI/CD Workshop

A hands-on workshop where you'll deploy a Node.js service into infinity (AS24 EKS) application with full CI/CD pipeline using GitHub Actions and AWS CDK.

## 🚀 Quick Navigation

| Phase | Focus | Key Steps |
|-------|-------|-----------|
| **Phase 1** | [Understanding Foundation](#phase-1-understanding-the-foundation) | Explore app, compare target state |
| **Phase 2** | [Infrastructure as Code](#phase-2-infrastructure-as-code) | GitHub Actions roles, ECR, CDK |
| **Phase 3** | [CI/CD Pipeline](#phase-4-cicd-pipeline) | GitHub Actions workflows |
| **Phase 4** | [Verification](#phase-5-verification--wrap-up) | End-to-end testing |

## What You'll Build

By the end of this workshop, you'll have:
- ✅ Necessary Infrastructure as Code for CI/CD
- ✅ Bootstrap pipeline for necessary infrastructure
- ✅ CI pipeline for Building & preparing artifacts for deployment
- ✅ CD pipeline for deploying the service to infinity

## Workshop Philosophy

This workshop follows a **"progressive complexity"** approach:
- **Start Simple**: Begin with basic concepts and working examples
- **Build Incrementally**: Add complexity step by step
- **Test Frequently**: Verify each component works before moving on
- **Learn by Doing**: Hands-on experience with real AWS and GitHub infrastructure

You'll move from a minimal starting point to a complete, production-ready CI/CD pipeline.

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
node --version    # Should be 22+ 
yarn --version    # Should be 1.22+
scloud --version  # Should be 4.4.0
git --version     # Any recent version
docker --version  # Optional for local testing

# ✅ Access Check  
scloud account login as24-playground AdminAccess # Access AS24 playground account (347998200077)
```

### 1. Repository Setup

***Fork `AutoScout24/platform-advocates-cicd-workshop` under AutoScout24 GitHub org and change the name of the repository to   `[your-initials]-cicd-workshop`***

```bash
git clone git@github.com:AutoScout24/[your-initials]-cicd-workshop.git

cd [your-initials]-cicd-workshop

# Set your unique service name in parameters.sh
# Edit the SERVICE variable to use your initials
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
curl -v http://localhost:3000/diagnostics/heartbeat
# Should return: {"status":"ok"}
```

### 4. AWS Authentication
```bash
# Use scloud if available
scloud account login as24-playground AdminAccess
```

## 📋 Workshop Progress Tracker

**Use this checklist to track your progress:**

### Phase 1: Foundation ✅
- [ ] Step 1: Explored current state and tested locally
- [ ] Step 2: Compared with target state and understood structure
- [ ] Step 3: Personalized service name in `parameters.sh`

### Phase 2: Infrastructure ✅  
- [ ] Step 4: Creating roles in IAC `github-action-roles.ts`
- [ ] Step 5: Updated `deploy/bin/index.ts` and deployed roles
- [ ] Step 6: Verified role creation in AWS console
- [ ] Step 7: Adding `bootstrap.yaml` to automate roles & ECR deployment

### Phase 3: CI/CD Pipeline ✅
- [ ] Step 8: Created basic CI workflow (`.github/workflows/ci.yaml`)
- [ ] Step 9: Added AWS authentication to CI
- [ ] Step 10: Added CDK build job
- [ ] Step 11: Added Docker build capability
- [ ] Step 12: Created deployment workflow (`.github/workflows/cd.yaml`)
- [ ] Step 13: Connected CI to CD pipeline
- [ ] Step 14: Added Slack notifications (optional)

### Phase 4: Verification ✅
- [ ] Step 15: Tested complete pipeline end-to-end
- [ ] Step 16: Compared with target and planned next steps

## Workshop Structure

### Phase 1: Understanding the Foundation
**"What Are We Building?"**

#### Architecture Overview

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Developer     │    │   GitHub Actions │    │      AWS        │
│                 │    │                  │    │                 │
│ ┌─────────────┐ │    │ ┌──────────────┐ │    │ ┌─────────────┐ │
│ │ Git Push    │ ├────┤ │ Boostrap     │ ├────┤ │ ECR/IAM/ELB │ │
│ └─────────────┘ │    │ │ -Prepare     │ │    │ └─────────────┘ │
│                 │    │ └──────────────┘ │    |                 |
│                 │    │ ┌──────────────┐ │    │                 │
|                 |    | │ CI pipeline  │ |    |                 | 
|                 |    | │ -Test & Build│ ├────┤                 | 
│ ┌─────────────┐ │    │ │ -Publish     │ │    │ ┌─────────────┐ │
│ │ Local Dev   │ │    │ └──────────────┘ │    │ │   Service   │ │
│ └─────────────┘ │    │                  │    │ │Infinity/EKS │ │
└─────────────────┘    │ ┌──────────────┐ │    │ └─────────────┘ │
                       │ │ CD Pipeline  │ │    │                 │
                       │ │ -CDK Deploy  │ ├────┤ ┌─────────────┐ │
                       │ └──────────────┘ │    │ │Custom Runner| |
                       │                  │    | |Infinity/EKS | |
                       └──────────────────┘    │ └─────────────┘ │
                                               └─────────────────┘
```
#### Files You'll change or create During Workshop

```
[your-initials]-cicd-workshop/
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

#### Step 1: Explore Current State
- Examine the basic Node.js service structure
- Test the application locally with `yarn start`
- Open `src/app.ts` to see the Express application
- Check the health endpoint: `curl -v http://localhost:3000/diagnostics/heartbeat`

#### Step 2: Compare with Target
- Explore the existing `deploy` directory structure
- Look at `deploy/lib/service.ts` to understand InfinityService
- Review `scripts/parameters.sh` for configuration
- Compare `master` and `complete` branches to identify missing CI/CD workflows.

#### Step 3: Personalize Your Service
Edit `scripts/parameters.sh` - **Important**: Use YOUR initials consistently:

**Before (default):**
```bash
export SERVICE="pad-cicd-workshop"
export REPOSITORY="platform-advocates-cicd-workshop"
```

**After (your changes):**
```bash
export SERVICE="[your-initials]-cicd-workshop"
export REPOSITORY="[your-initials]-cicd-workshop" 
# Example: If your name is John Doe:
# export SERVICE="jd-cicd-workshop" 
# export REPOSITORY="jd-cicd-workshop"
```

**Note**: This naming convention prevents conflicts between workshop participants.

### Phase 2: Infrastructure as Code
**"Building Your Deployment Foundation"**

#### Step 4: Create GitHub Actions IAM Roles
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

#### Step 5: Deploy GitHub Actions Roles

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

const serviceName = '[your-initials]-cicd-workshop'
const repoName = '[your-ininitials]-cicd-workshop'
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
cd deploy && yarn format:fix
chmod +x scripts/deploy-gh-action-roles.sh
scloud account login as24-playground AdminAccess # Login to playground account
./scripts/deploy-gh-action-roles.sh # Deploy GitHub action roles to playground account
```


#### Step 6: Verify Role Creation
- Check AWS IAM console for roles & OIDC existence
- Verify the attached permissions (e.g: `ecr:PutImage`, the role should allow pushing Docker images to ECR.)

#### Step 7: Adding Bootstrap Workflow to Automate Deployment
Now that we've manually created our roles, let's create a workflow that can automatically deploy both the roles and ECR repository. This makes our infrastructure setup repeatable and version-controlled. For more details on the roles, check the [platform docs](https://docs.services.as24.tech/products/as24-aws-cdk/resources/github-actions-roles/#githubactionsrole))

Create a new file at `.github/workflows/bootstrap.yaml`:

````yaml
# filepath: .github/workflows/bootstrap.yaml
name: Bootstrap

permissions:
  id-token: write
  contents: write
  pull-requests: write

on:
  pull_request:
    paths:
      - 'deploy/lib/github-action-roles.ts'
      - 'deploy/bin/index.ts'
  push:
    paths:
      - 'deploy/lib/github-action-roles.ts'
      - 'deploy/bin/index.ts'
    branches:
      - main
      - master

jobs:
  Bootstrap:
    runs-on: as24-base-arm
    env:
      VERSION: ${{ github.run_number }}
      GH_TOKEN: ${{ github.token }}
      FAST_HTTPAUTH: ${{ secrets.FAST_HTTPAUTH }}
      FAST_TOKEN: ${{ secrets.FAST_TOKEN }}
      FAST_USER: ${{ secrets.FAST_USER }}
      FAST_EMAIL: ${{ secrets.FAST_EMAIL }}
      AWS_ACCOUNT_ID: 347998200077
      AWS_REGION: eu-west-1
      SERVICE: [your-initials]-cicd-workshop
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
          role-to-assume: arn:aws:iam::${{ env.AWS_ACCOUNT_ID }}:role/GithubActionsRole-Deploy-${{ github.event.repository.name }}
          aws-region: ${{ env.AWS_REGION }}

      - name: Deploy Roles for GitHub Actions
        run: ./scripts/deploy-gh-action-roles.sh

      - name: Deploy ECR
        run: ./scripts/deploy-ecr.sh
`````

### Phase 3: Build Process
**"Packaging Your Application"**

#### Step 8: Create Basic CI Workflow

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
    env:
      FAST_HTTPAUTH: ${{ secrets.FAST_HTTPAUTH }}
      FAST_TOKEN: ${{ secrets.FAST_TOKEN }}
      FAST_USER: ${{ secrets.FAST_USER }}
      FAST_EMAIL: ${{ secrets.FAST_EMAIL }}
    steps:
      - uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '22'    
      - name: Install Yarn
        run:  npm -g install yarn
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

#### Step 9: Add AWS Authentication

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
  FAST_HTTPAUTH: ${{ secrets.FAST_HTTPAUTH }}
  FAST_TOKEN: ${{ secrets.FAST_TOKEN }}
  FAST_USER: ${{ secrets.FAST_USER }}
  FAST_EMAIL: ${{ secrets.FAST_EMAIL }}
  # Add these new env variables
  AWS_ACCOUNT_ID: 347998200077
  AWS_REGION: eu-west-1
  GH_TOKEN: ${{ github.token }}
  SERVICE: yc-cicd-workshop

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
      - name: Install Yarn
        run:  npm -g install yarn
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

#### Step 10: Add CDK Build Job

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

#### Step 11: Add Docker Build

**Add Docker building capability:**

```yaml
# Update your test job to include Docker steps
  test:
    name: Test and Build
    runs-on: as24-docker-arm  # Change to docker runner
    steps:
      # ... existing steps ...
      
      # Add these Docker steps after your existing steps
      - name: Login to Docker Hub
        uses: docker/login-action@v3
        with:
          username: ${{ secrets.DOCKERHUB_USER }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3
      - name: Build Docker Image
        run: |
          docker --version
          scripts/build.sh
```

**Test:** Push and verify Docker image builds successfully. **Understanding:** This builds your Docker image but doesn't push it anywhere yet.

#### Step 12: Create Deployment Workflow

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
      - name: Install Yarn
        run: npm -g install yarn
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

#### Step 13: Connect CI to CD

**Update your CI workflow to trigger CD on successful builds:**

Add this job to your `ci.yaml`:

```yaml
  # Add version generation
env:
  VERSION: "${{ github.run_number }}"
  # ... existing env vars ...

# Add this job at the end of ci.yaml
  DeployOnSuccess:
    if: github.ref == 'refs/heads/master' && github.event_name == 'push'
    needs: [test, BuildCDK]
    uses: ./.github/workflows/cd.yaml
    secrets: inherit
    with:
      version: ${{ github.run_number }}
```

**Test:** Push to master branch and watch the complete pipeline: CI → CD. **Understanding:** Only successful builds on master trigger deployment.

#### Step 14: Add Slack Notifications (Optional)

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

### Phase 4: CI/CD Pipeline
**"Automating Everything"**

#### Step 8: Test the CI Workflow from complete Branch

** In this step we will compare the complete workflows with previous ci/cd workflows:**

1. Update and compare Continuous integration pipeline `.github/workflows/ci.yaml`:

```yaml
name: Continuous Integration

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: false

permissions:
  id-token: write
  contents: write
  pull-requests: write

on:
  pull_request:
  push:
    branches:
      - main
      - master
  workflow_dispatch:

env:
  VERSION: "${{ github.run_number }}-${{ github.run_attempt }}"
  GH_TOKEN: ${{ github.token }}
  FAST_HTTPAUTH: ${{ secrets.FAST_HTTPAUTH }}
  FAST_TOKEN: ${{ secrets.FAST_TOKEN }}
  FAST_USER: ${{ secrets.FAST_USER }}
  FAST_EMAIL: ${{ secrets.FAST_EMAIL }}
  AWS_ACCOUNT_ID: 347998200077
  AWS_REGION: eu-west-1
  SERVICE: [your-initials]-cicd-workshop
  BRANCH_NAME: ${{ github.head_ref || github.ref_name }}

jobs:
  BuildCDK:
    name: Building CDK
    runs-on: as24-docker-arm
    outputs:
      VERSION: ${{ env.VERSION }}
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
      - name: Cache dependencies
        uses: AutoScout24/as24-gh-actions-library/cache@v0.0.33
        with:
          path: |
            /home/runner/.cache/yarn
          key: yarn-cache-${{ hashFiles('deploy/yarn.lock') }}
      - name: Synth
        run: scripts/synth.sh
      - name: Publish
        if: github.ref == 'refs/heads/main' || github.ref == 'refs/heads/master'
        run: |
          cd deploy
          zip -r cdk.out.zip cdk.out
          curl --fail-with-body -u $FAST_USER:$FAST_TOKEN --upload-file cdk.out.zip "https://fast.services.as24.tech/artifactory/github-actions-artefacts/${{ env.SERVICE }}/${{ env.BRANCH_NAME }}-${{ env.VERSION }}/cdk.out.zip"

  BuildApp:
    name: Building Service
    runs-on: as24-docker-arm
    outputs:
      VERSION: ${{ env.VERSION }}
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
      - name: Cache dependencies
        uses: AutoScout24/as24-gh-actions-library/cache@v0.0.33
        with:
          path: |
            /home/runner/.cache/yarn
          key: yarn-cache-${{ hashFiles('yarn.lock') }}
      - name: Login to Docker Hub
        uses: docker/login-action@v3
        with:
          username: ${{ secrets.DOCKERHUB_USER }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3
      - name: Build Docker Image
        run: scripts/build.sh
      - name: Publish Docker Image
        if: github.ref == 'refs/heads/main' || github.ref == 'refs/heads/master'
        run: scripts/publish.sh

  PostBuild:
    if: github.ref == 'refs/heads/main' || github.ref == 'refs/heads/master'
    runs-on: as24-base-arm
    outputs:
      VERSION: ${{ env.VERSION }}
    needs:
      - BuildApp
      - BuildCDK
    steps:
      - name: Versions
        run: |
          echo "App version: ${{env.VERSION}}"
      - uses: actions/checkout@v4
      - name: Create tag and release
        run: |
          git config user.name $GITHUB_ACTOR
          git config user.email $GITHUB_ACTOR@users.noreply.github.com
          git tag -a ${{env.VERSION}} -m "Release ${{env.VERSION}}"
          git push origin ${{env.VERSION}}

  CD:
    if: github.ref == 'refs/heads/main' || github.ref == 'refs/heads/master'
    needs: 
      - PostBuild
    uses: ./.github/workflows/cd.yaml
    secrets: inherit
    with:
      version: ${{ needs.PostBuild.outputs.VERSION }}

  SendSlackNotification:
    if: failure()
    needs:
      - BuildApp
      - BuildCDK
    uses: ./.github/workflows/slack-notification.yaml
    secrets: inherit
    with:
      failed: true
```

**2. Update & Compare Continuous Delivery pipeline `.github/workflows/cd.yaml`:**

```yaml
name: Continuous Delivery

concurrency:
  group: ${{ github.workflow }}
  cancel-in-progress: false

permissions:
  id-token: write
  contents: write
  pull-requests: write

on:
  workflow_call:
    inputs:
      version:
        required: true
        type: string
        description: Artifact version to deploy
  workflow_dispatch:

env:
  GH_TOKEN: ${{ github.token }}
  FAST_HTTPAUTH: ${{ secrets.FAST_HTTPAUTH }}
  FAST_TOKEN: ${{ secrets.FAST_TOKEN }}
  FAST_USER: ${{ secrets.FAST_USER }}
  FAST_EMAIL: ${{ secrets.FAST_EMAIL }}
  AWS_ACCOUNT_ID: 347998200077
  AWS_REGION: eu-west-1
  SERVICE: [your-initials]-cicd-workshop
  VERSION: ${{ inputs.VERSION || github.ref_name }}
  BRANCH_NAME: ${{ github.head_ref || github.ref_name }}

jobs:
  Deploy:
    environment:
      name: prod
      url: ${{ steps.Deploying.outputs.ENDPOINT_URL }}
    runs-on: as24-docker-arm
    steps:
      - name: Check if version was passed as input
        run: |
          echo "Checking if version ${VERSION} was provided..."
          if [ "${VERSION}" == "" ]; then
            echo "Version is empty, exiting..."
            exit 1
          fi
      - uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '22'
      - name: Install Yarn
        run: npm -g install yarn
      - name: Preparing artifact
        run: |
          echo "Pulling build artifact ${VERSION}..."
          curl -o release.zip --fail-with-body -u $FAST_USER:$FAST_TOKEN "https://fast.services.as24.tech/artifactory/github-actions-artefacts/${{ env.SERVICE }}/${{ env.BRANCH_NAME }}-${{ env.VERSION }}/cdk.out.zip"
          unzip -o release.zip -d deploy
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::${{ env.AWS_ACCOUNT_ID }}:role/GithubActionsRole-Deploy-${{ github.event.repository.name }}
          aws-region: ${{ env.AWS_REGION }}
      - name: Deploy
        id: Deploying
        run: scripts/deploy.sh

  SendSlackNotification:
    if: failure()
    needs: 
      - Deploy
    uses: ./.github/workflows/slack-notification.yaml
    secrets: inherit
    with:
      failed: true
```

**Test:** Push to master branch and watch the complete pipeline: CI → CD. **Understanding:** Only successful builds on master trigger deployment.

#### Step 14: Add Slack Notifications (Optional)

** Update and compare `.github/workflows/slack-notification.yaml`:**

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
        uses: slackapi/slack-github-action@v1.26.0
        env:
          SLACK_BOT_TOKEN: ${{ secrets.SLACK_BOT_TOKEN }}
        with:
          channel-id: pad-notifications
          payload: |
            {
              "text": "${{ github.repository }} Pipeline failed",
              "attachments": [
                {
                  "pretext": "${{ github.workflow }} - ${{ github.event_name }} on ${{ github.ref }} - <${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}|View Details>",
                  "color": "a7284a",
                  "fields": [
                    {
                      "title": "Status",
                      "short": true,
                      "value": "Failed"
                    }
                  ]
                }
              ]
            }
```


#### Step 11: End-to-End Testing
- Trigger pipeline via git push
- Monitor deployment in GitHub Actions
- Verify automated deployment works

### Phase 5: Verification & Wrap-up
**"Seeing It All Work"**

#### Step 15: Test Complete Pipeline
- Make a code change and push to trigger CI/CD
- Monitor the full automated deployment process
- Verify your service updates automatically

#### Step 16: Compare with Target
- Compare your `master` branch with `complete` branch
- Celebrate your CI/CD pipeline achievement
- Plan next steps and cleanup
````markdown
## Quick Start Commands

### During Workshop
```bash
# Build and test locally
yarn test:ci
yarn test:ci -u # To update snaphosts after renaming services or cdk code changes

# Build locally  
./scripts/build.sh

### Troubleshooting
```bash
# Bootstrap the account (if needed)
npx cdk bootstrap <aws://ACCOUNT_ID/AWS_REGION>

```

## Post-Workshop

### Cleanup Resources
```bash
# Clean up AWS resources to avoid charges
yarn cdk destroy ${SERVICE}-service
yarn cdk destroy ${SERVICE}-ecr

```

### Next Steps
- **Advanced Features**: Add some datadog monitors or changes widgets
- **Integration Tests**: Add comprehensive test suites
- **Security**: Implement security scanning and compliance checks

### Support Resources
- **Platform Onboarding Slack**: #platform-advocates-tech-onboarding-support
- **Documentation**: [AS24 Platform Docs](https://docs.services.as24.tech/products/github/actions/overview/)
- **Custom actions**: [as24 actions library](https://github.com/AutoScout24/as24-gh-actions-library)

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

**Workshop Duration**: 2 hours  
**Difficulty Level**: Intermediate  
**Prerequisites**: Basic knowledge of Node.js, Git, and AWS concepts
