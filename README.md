# Platform Advocates CI/CD Workshop

A hands-on workshop where you'll deploy Node.js service into infinity (AS24 EKS) application with full CI/CD pipeline.

## 🚀 Quick Navigation

| Phase | Focus | Key Steps |
|-------|-------|-----------|
| **Phase 1** | [Understanding Foundation](#phase-1-understanding-the-foundation-20-min) | Explore app, compare target state |
| **Phase 2** | [Infrastructure as Code](#phase-2-infrastructure-as-code-45-min) | GitHub Actions roles, ECR, CDK |
| **Phase 3** | [Containerization](#phase-3-containerization--build-process-35-min) | Docker, build scripts, ECR push |
| **Phase 4** | [CI/CD Pipeline](#phase-4-cicd-pipeline-35-min) | GitHub Actions workflows |
| **Phase 5** | [Verification](#phase-5-verification--wrap-up-15-min) | End-to-end testing |

⏱️ **Total Time**: 2 hours | 🎯 **Skill Level**: Intermediate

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
node --version    # Should be 18+ 
yarn --version    # Should be 1.22+
scloud --version  # Should be 4.4.0
git --version     # Any recent version
docker --version  # Optional for local testing

# ✅ Access Check  
scloud account login as24-playground AdminAccess # Access AS24 playground account (347998200077)
```

### 1. Repository Setup
```bash
# Clone the workshop repository with your initials
git clone git@github.com:AutoScout24/platform-advocates-cicd-workshop.git [your-initials]-cicd-workshop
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
curl http://localhost:3000/diagnostics/heartbeat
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
- [ ] Step 2: Compare with target state and understand structure
- [ ] Step 3: Personalized service name in `parameters.sh`

### Phase 2: Infrastructure ✅  
- [ ] Step 4: Created `github-action-roles.ts`
- [ ] Step 5: Updated `deploy/bin/index.ts` and deployed roles
- [ ] Step 6: Verified role creation in AWS console

### Phase 3: Containerization ✅
- [ ] Step 7: Created production Dockerfile
- [ ] Step 8: Verified build scripts work locally
- [ ] Step 9: Deployed ECR and pushed first image

### Phase 4: CI/CD Pipeline ✅
- [ ] Step 10: Created basic CI workflow (`.github/workflows/ci.yaml`)
- [ ] Step 11: Added AWS authentication to CI
- [ ] Step 12: Added CDK build job
- [ ] Step 13: Added Docker build capability
- [ ] Step 14: Created deployment workflow (`.github/workflows/cd.yaml`)
- [ ] Step 15: Connected CI to CD pipeline
- [ ] Step 16: Added Slack notifications (optional)

### Phase 5: Verification ✅
- [ ] Step 13: Tested complete pipeline end-to-end
- [ ] Step 14: Compared with target and planned next steps

**🎯 Workshop Complete**: All checkboxes marked = You've built a production-ready CI/CD pipeline!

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
chmod +x scripts/deploy-gh-action-roles.sh
scloud account login as24-playground AdminAccess # Login to playground account
./scripts/deploy-gh-action-roles.sh # Deploy GitHub action roles to playground account
```


#### Step 6: Verify Role Creation (5 min)
- Check AWS IAM console for roles & OIDC existence
- Verify attached permissions are attached

### Phase 3: Boostrap & Build Process (35 min)
**"Packaging Your Application"**

#### Step 7: Bootstrap Pipeline for Roles & ECR (10 min)

**Goal:** Automate the deployment of IAM roles and ECR using a GitHub Actions workflow.

##### 1. Create the Bootstrap Workflow

Create `.github/workflows/bootstrap.yaml` with the following content:

```yaml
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

      # Note: This step will fail the first time if the IAM role does not exist yet.
      # You must manually deploy the roles once using the deploy-gh-action-roles.sh script with admin permissions.
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::${{ env.AWS_ACCOUNT_ID }}:role/GithubActionsRole-Deploy-${{ github.event.repository.name }}
          aws-region: ${{ env.AWS_REGION }}

      - name: Deploy Roles for GitHub Actions
        run: ./scripts/deploy-gh-action-roles.sh

      - name: Deploy ECR
        run: ./scripts/deploy-ecr.sh
```

##### 2. How It Works

- **Triggers:** Runs on changes to IAM roles or CDK entrypoint files.
- **AWS Auth:** Uses OIDC to assume the deploy role (must exist first).
- **Deploys:** 
  - IAM roles for GitHub Actions (`deploy-gh-action-roles.sh`)
  - ECR repository (`deploy-ecr.sh`)

##### 3. First-Time Setup

> **Important:** The deploy IAM role must exist before this workflow can run.  
> Run `./scripts/deploy-gh-action-roles.sh` manually with admin permissions the first time.

##### 4. Test the Workflow

- Make a change to `deploy/lib/github-action-roles.ts` or `deploy/bin/index.ts`.
- Push to your branch or open a PR.
- Check the Actions tab for the `Bootstrap` workflow run.
- Confirm both roles and ECR are deployed successfully.

**Result:** You now have a repeatable, automated way to deploy IAM roles and ECR from GitHub Actions!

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

**1. Create `.github/workflows/ci.yaml` (Main CI Pipeline):**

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
        run: echo "App version: ${{env.VERSION}}"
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

**2. Create `.github/workflows/cd.yaml` (Continuous Delivery):**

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
  SERVICE: pad-cicd-workshop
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

**3. Create `.github/workflows/slack-notification.yaml` (Notifications):**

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
          channel-id: #platform-engineering-support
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
./scripts/build.sh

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
``````
