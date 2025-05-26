import { expressBridge } from '@autoscout24/culture'
import { TogglingApi } from '@autoscout24/toguru-client'
import express from 'express'
import wrapAsyncMiddleware from './express/asyncSupport'
import { errorHandler } from './express/errorHandler'
import logger, { noop } from './infrastructure/logging'
import { requestCountMiddleware } from './infrastructure/metrics'
import { testToggle } from './infrastructure/toggles'

const application = (
  toguruExpressClient: (req: express.Request) => TogglingApi,
  log: logger = noop,
) => {
  const app = express()

  app.get('/diagnostics/heartbeat', (_req, res) => {
    res.send()
  })

  // Define your routes / wire middleware below

  app.get(
    '/platform-advocates-cicd-workshop',
    requestCountMiddleware('platform-advocates-cicd-workshop'),
    wrapAsyncMiddleware(async (req, res) => {
      const culture = expressBridge.cultureFromRequest(req)
      const togglingApi = await toguruExpressClient(req)

      res.json({
        culture: culture?.iso ?? null,
        testToggle: togglingApi.isToggleEnabled(testToggle),
      })
    }),
  )

  // For serving static content, uncomment the line below and tweak the paths
  // app.use('/assets/', express.static('public'))

  // Error handler must be the last one
  app.use(errorHandler(log))

  return app
}

export default application
