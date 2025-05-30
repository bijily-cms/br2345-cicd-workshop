import '@autoscout24/aws-cdk'
import * as app from '../bin/index'

describe('Service stack', () => {
  it('generated template does not change unexpectedly', () => {
    expect(app.service).toMatchCdkSnapshot()
  })
})
