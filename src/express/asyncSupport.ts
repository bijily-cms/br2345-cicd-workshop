import { NextFunction, Request, Response } from 'express'

/**
 * Convert an async middleware/handler into a regular express wrapper so errors are propagated properly
 *
 * https://strongloop.com/strongblog/async-error-handling-expressjs-es7-promises-generators/#usinges7asyncawait
 * https://itnext.io/using-async-await-to-write-cleaner-route-handlers-7fc1d91b220b
 *
 * Usage
 *
 * app.get('/foo', asyncSupport(async (req, res, next) => {
 *    ...
 * }))
 */
const asyncSupport =
  (f: (_req: Request, _res: Response, _next: NextFunction) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) =>
    f(req, res, next).catch(next)

export default asyncSupport
