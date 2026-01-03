import { Request, Response, NextFunction } from 'express'
import { ErrorWithStatus } from '~/models/Error'

export const wrapReqHandler = (callback: any) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await callback(req, res)
    } catch (error) {
      next(error)
    }
  }
}
