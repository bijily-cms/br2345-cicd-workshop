import {
  ContainerImage,
  InfinityServiceCustomResource,
} from '@autoscout24/aws-cdk'
import { Stack, StackProps, CfnOutput } from 'aws-cdk-lib'
import { Construct } from 'constructs'

export type ServiceProps = {
  serviceName: string
  image: ContainerImage
}

export class Service extends Stack {
  constructor(app: Construct, id: string, props: StackProps & ServiceProps) {
    super(app, id, props)

    this.createInfinityService(props)
  }

  createInfinityService(props: StackProps & ServiceProps) {
    const service = new InfinityServiceCustomResource(this, 'Service', {
      serviceName: props.serviceName,
      image: props.image,
      memory: 256,
      cpu: 128,
      cpuArchitecture: 'arm64',
      loadBalancerExposure: 'internal',
      containerPort: 3000,
      minCapacity: 1,
      healthCheckPath: '/diagnostics/heartbeat',
    })

    new CfnOutput(this, 'ServiceURL', {
      value: `https://${service.dnsName}/platform-advocates-cicd-workshop`,
    })
  }
}
