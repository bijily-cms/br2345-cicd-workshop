import { ToguruClientConfig } from '@autoscout24/toguru-client'

const Config = {
  server: {
    port: (process.env.PORT && parseInt(process.env.PORT, 0)) || 3000,
  },
  metrics: {
    globalTags: [],
    //dot is necessary at the next line because hot-spots doesn't add it (see https://github.com/brightcove/hot-shots/blob/4fbf70f68c1a2959c5335ed0bbb3000ad1bc9f67/lib/statsd.js#L212)
    prefix:
      process.env.DATADOG_PREFIX || 'platform-advocates-cicd-workshop' + '.',
    agent: {
      host: process.env.DD_AGENT_HOST || 'localhost',
      port:
        (process.env.DATADOG_AGENT_PORT &&
          parseInt(process.env.DATADOG_AGENT_PORT, 0)) ||
        8125,
    },
  },
  toguru: {
    endpoint: 'https://toguru.tools.autoscout24.com/togglestate',
    refreshIntervalMs: 5000,
  } as ToguruClientConfig,
  environment: (() => {
    switch (process.env.NODE_ENV) {
      case 'production':
        return 'production' as const
      case 'test':
        return 'test' as const
      default:
        return 'development' as const
    }
  })(),
}

type Config = typeof Config

export type MetricsConfig = Config['metrics']

export default Config
