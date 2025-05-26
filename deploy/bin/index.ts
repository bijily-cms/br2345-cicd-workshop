import { App, ContainerImage, ServiceECRStack } from '@autoscout24/aws-cdk'
import { Service } from '../lib/service'
import { GitHubActionRoles } from '../lib/github-action-roles'

const app = new App({
  metadata: {
    segment: 'as24-platform-engineering',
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

// Instantiate the GitHubActionRoles
export const gitHubActionRoles = new GitHubActionRoles(
  app,
  repoName + '-gh-action-roles',
  {
    env,
    serviceName,
    repoName,
  },
)

const buildRoleArn = `arn:aws:iam::${account}:role/GithubActionsRole-Build-${repoName}`

export const ecr = new ServiceECRStack(app, `${serviceName}-ecr`, {
  env,
  serviceName,
  buildRoleArn,
})

export const service = new Service(app, serviceName, {
  env,
  serviceName,
  image: ContainerImage.fromEcrRepository(ecr.repository, dockerTag),
})
