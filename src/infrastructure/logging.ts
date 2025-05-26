import pino from 'pino'
import config from '../config/config'

const logger = pino({
  enabled: true,
  timestamp: false,
  messageKey: 'message',
  ...(config.environment !== 'production' ? { base: {} } : {}),
  formatters: {
    level: (level: string): object => ({ level }),
  },
})

type logger = typeof logger

export const noop: logger = pino({ enabled: false })

export default logger
