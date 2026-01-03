import { Request, Response } from 'express'
import path from 'path'
export const imageController = (req: Request, res: Response) => {
  const { name } = req.params
  res.sendFile(path.resolve('uploads', name), (err) => {
    if (err) {
      return res.status((err as any).status).send('not foud')
    }
  })
}
