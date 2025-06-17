import { App, ContainerImage, ServiceECRStack } from '@autoscout24/aws-cdk'
import { Service } from '../lib/service'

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


export const ecr = new ServiceECRStack(app, `${serviceName}-ecr`, {
  env,
  serviceName,
})

export const service = new Service(app, serviceName, {
  env,
  serviceName,
  image: ContainerImage.fromEcrRepository(ecr.repository, dockerTag),
})
