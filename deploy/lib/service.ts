import {
  ContainerImage,
  DatadogDashboardCustomResource,
  DatadogWidget,
  InfinityServiceCustomResource,
  OpsgenieSnsTopic,
} from '@autoscout24/aws-cdk'
import { Stack, StackProps, CfnOutput, Duration } from 'aws-cdk-lib'
import { Construct } from 'constructs'
import { Topic } from 'aws-cdk-lib/aws-sns'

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
    // This code creates an opsgenie sns topic which is required to enable
    // alarms for your service. The 'opsgenie-api-key' must be stored in AWS SSM
    // as an unencrypted parameter and its value must be a valid and working Opsgenie API key (UUID format).
    const alertsTopic: Topic = new OpsgenieSnsTopic(this, 'OpsGenieTopic', {
      apiKey: {
        type: 'ssm',
        parameterName: 'opsgenie-api-key',
      },
    }).topic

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
      alarming: {
        notificationArn: alertsTopic.topicArn,
        alarms: [
          {
            type: 'HTTPCode_5XX_Count',
            threshold: 10,
            period: Duration.minutes(1),
            evaluationPeriods: 1,
            alarmDescriptionSuffix: 'Critical:',
          },
          {
            type: 'TargetResponseTime',
            threshold: 1.5,
            period: Duration.minutes(1),
            evaluationPeriods: 3,
            alarmDescriptionSuffix: 'Critical:',
          },
        ],
      },
    })

    const serviceNameUnderscore = props.serviceName.replace(/-/g, '_')

    const dashboard = new DatadogDashboardCustomResource(this, 'Dashboard', {
      widgets: [
        DatadogWidget.forInfinityService(this, 'InfinityServiceWidget', {
          infinityService: service,
        }),
        DatadogWidget.group(
          [
            DatadogWidget.timeseries({
              title: 'Requests count by route',
              requests: [
                {
                  q: `sum:${serviceNameUnderscore}.request.count{type:ok} by {route}.as_rate()`,
                },
                {
                  q: `sum:${serviceNameUnderscore}.request.count{type:error} by {route}.as_rate()`,
                  style: {
                    palette: 'warm',
                  },
                },
              ],
            }),
            DatadogWidget.timeseries({
              title: 'Internal Exception Count',
              requests: [
                {
                  q: `sum:${serviceNameUnderscore}.request.exception{type:unhandled-exception}.as_rate()`,
                },
                {
                  q: `sum:${serviceNameUnderscore}.request.exception{type:unhandled-rejection}.as_rate()`,
                },
                {
                  q: `sum:${serviceNameUnderscore}.request.exception{type:bootstrap-exception}.as_rate()`,
                },
              ],
            }),
          ],
          {
            title: 'Application Metrics',
          },
        ),
      ],
    })

    new CfnOutput(this, 'ServiceURL', {
      value: `https://${service.dnsName}/platform-advocates-cicd-workshop`,
    })
    new CfnOutput(this, 'DashboardURL', { value: dashboard.url })
  }
}
