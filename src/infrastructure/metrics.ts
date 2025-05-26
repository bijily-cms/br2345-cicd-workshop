import { NextFunction, Request, Response } from 'express'
import { StatsD } from 'hot-shots'
import config from '../config/config'

const client = new StatsD({
  host: config.metrics.agent.host,
  port: config.metrics.agent.port,
  globalTags: config.metrics.globalTags,
  prefix: config.metrics.prefix,
  mock: config.environment === 'test',
})

const exceptionCounter =
  (
    type: 'unhandled-exception' | 'unhandled-rejection' | 'bootstrap-exception',
  ) =>
  () =>
    client.increment('request.exception', [`type:${type}`])

// Some commonly used metrics
export const unhandledException = exceptionCounter('unhandled-exception')
export const unhandledRejection = exceptionCounter('unhandled-rejection')
export const boostrapException = exceptionCounter('bootstrap-exception')

// Some commonly used middleware
export const requestCountMiddleware =
  (route: string) =>
  (_: Request, res: Response, next: NextFunction): any => {
    const count = (type: 'ok' | 'error') =>
      client.increment('request.count', [`type:${type}`, `route:${route}`])

    res.once('finish', () => {
      if (res.statusCode >= 300) {
        count('error')
      } else {
        count('ok')
      }
    })

    next()
  }

// Add your custom metrics here

export default client
