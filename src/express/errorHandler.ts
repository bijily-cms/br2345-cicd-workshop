import { NextFunction, Request, Response } from 'express'
import finalhandler from 'finalhandler'
import { Logger } from 'pino'

export const errorHandler =
  (log: Logger) =>
  (err: any, req: Request, res: Response, _next: NextFunction) => {
    if (err) {
      log.error(err)
    }
    return finalhandler(req, res)(err)
  }
