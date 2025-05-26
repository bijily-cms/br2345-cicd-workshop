import { expressBridge as cultureExpressBridge } from '@autoscout24/culture'
import { toguruClient, toguruExpressBridge } from '@autoscout24/toguru-client'
import { Request } from 'express'
import application from './app'
import Config from './config/config'
import log from './infrastructure/logging'
import * as metrics from './infrastructure/metrics'

const start = async (config: Config) => {
  const signals: NodeJS.Signals[] = ['SIGTERM', 'SIGINT', 'SIGHUP']

  const toguruExpressClient = await toguruExpressBridge.client({
    client: toguruClient(config.toguru),
    extractors: {
      uuid: toguruExpressBridge.requestExtractors.cookieValue('as24Visitor'),
      attributes: [
        {
          attribute: 'culture',
          extractor: (req: Request) =>
            cultureExpressBridge.cultureFromQueryString(req.query)?.iso ?? // fragment support
            cultureExpressBridge.cultureFromRequest(req)?.iso ?? // regular tld+path detection
            null,
        },
      ],
    },
  })

  try {
    const app = application(toguruExpressClient, log)

    const server = app.listen({ port: config.server.port }, () =>
      log.info(`🚀 Server ready at http://localhost:${config.server.port}`),
    )
    // This should be higher than the ALB idle timeout
    server.keepAliveTimeout = 65000

    signals.forEach((signal) => {
      process.on(signal, () => {
        log.info(`Received ${signal}, shutting down...`)
        server.close(() => {
          log.info('Closed all connections, process terminates.')
          process.exit(0)
        })
      })
    })

    process.on('uncaughtException', (err) => {
      log.error(err)
      metrics.unhandledException()
      process.exit(1)
    })

    process.on('unhandledRejection', (reason, p) => {
      log.error({ message: `Unhandled rejection`, reason, at: p })
      metrics.unhandledRejection()
      process.exit(1)
    })
  } catch (e) {
    log.error({ message: `Bootstrap exception`, reason: (e as Error).message })
    metrics.boostrapException()
    process.exit(1)
  }
}

export default start

start(Config)
