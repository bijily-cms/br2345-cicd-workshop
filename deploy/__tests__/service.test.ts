import '@autoscout24/aws-cdk'
import { Template } from 'aws-cdk-lib/assertions'
import * as app from '../bin/index'

describe('Service stack', () => {
  it('generated template does not change unexpectedly', () => {
    expect(app.service).toMatchCdkSnapshot()
  })

  it('has a dashboard URL output', () => {
    Template.fromStack(app.service).hasOutput('DashboardURL', {})
  })
})
