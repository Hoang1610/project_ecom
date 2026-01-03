import { Request, Response } from 'express'
import userService from '~/services/user.service'
export const registerController = async (req: Request, res: Response) => {
  const result = await userService.register(req.body)
  return res.json({
    message: 'register success',
    result
  })
}
export const loginController = async (req: Request, res: Response) => {
  const result = await userService.login(req.body)
  return res.json({
    message: 'login success',
    result
  })
}
export const getUserController = async (req: Request, res: Response) => {
  const result = await userService.get(req.params.id)
  return res.json({
    message: 'Get user success',
    result
  })
}
