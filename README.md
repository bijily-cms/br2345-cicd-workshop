# Platform Advocates Cicd Workshop

## Requirements

### GitHub Access

- Access to AS24 GitHub org, to clone the instructions repository
- Access to Github runners

### AWS access

- Admin Access to Playground account
- Scloud & aws cli installed locally

### Access to FASt

- Build CDK code & deploy gh actions roles

### Nodejs & yarn

- Build CDK code & deploy gh actions roles

### Docker

- Optional, for local testing

#### IDE

- VSCode or any other IDE of your choice

### Git

- Git client installed on your machine

## Setup

### Local Setup

To set up the local environment for the CICD workshop, follow these steps:

#### Clone the repository

   ```bash
   git clone platform-advocates/cicd-workshop
   cd cicd-workshop
   ```

#### Install dependencies

   ```bash
   yarn install
   ```

#### Build the CDK code

   ```bash
   yarn build
   ```

#### Deploy the GitHub Actions roles

   ```bash
   yarn deploy
   ```

#### Verify the deployment

   - Check the AWS console to ensure the roles are created successfully.
   - Verify that the GitHub Actions roles are configured correctly in your GitHub repository settings.