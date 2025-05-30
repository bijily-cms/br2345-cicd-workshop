import { cultures } from '@autoscout24/culture'
import { toguruTestHelpers } from '@autoscout24/toguru-client'
import { makeFetch as request } from 'supertest-fetch'
import application from '../src/app'
import { testToggle } from '../src/infrastructure/toggles'
import apiResponse from './api-response.json'

describe('The application', () => {
  const defaultToguruExpressClient = toguruTestHelpers.express.stubClient([])

  it('health check route works', async () => {
    const app = application(defaultToguruExpressClient)
    const response = await request(app as any)('/diagnostics/heartbeat')
    expect(response.status).toEqual(200)
  })

  it('platform-advocates-cicd-workshop route detects the locale from request TLD', async () => {
    const app = application(defaultToguruExpressClient)
    const response = await request(app as any)(
      '/platform-advocates-cicd-workshop',
      {
        headers: {
          host: 'local.autoscout24.de',
        },
      },
    )

    expect(response.json()).resolves.toEqual({
      culture: cultures.de_DE.iso,
      testToggle: testToggle.default,
    })
  })

  it('API contract test - platform-advocates-cicd-workshop route', async () => {
    const app = application(defaultToguruExpressClient)
    const response = await request(app as any)(
      '/platform-advocates-cicd-workshop',
      {
        headers: {
          host: 'local.autoscout24.de',
        },
      },
    )

    expect(response.json()).resolves.toEqual(apiResponse)
  })
})
