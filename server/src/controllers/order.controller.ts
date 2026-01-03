import { Request, Response } from 'express'
import orderService from '~/services/order.service'

export const addOrderController = async (req: Request, res: Response) => {
  const result = await orderService.add(req.body)
  return res.json({
    message: 'Add order success',
    result
  })
}

export const getOrdersController = async (req: Request, res: Response) => {
  const page = Number(req.query.page || 1)
  const limit = Number(req.query.limit || 10)
  const result = await orderService.getAll({ page, limit })
  return res.json({
    message: 'Get orders success',
    result
  })
}
export const getOrderDetailController = async (req: Request, res: Response) => {
  const result = await orderService.getDetail(req.params.id)
  return res.json({
    message: 'Get orders success',
    result
  })
}

export const editOrderController = async (req: Request, res: Response) => {
  const result = await orderService.edit(req.params.id, req.body)
  return res.json({
    message: 'Edit order success',
    result
  })
}

export const deleteOrderController = async (req: Request, res: Response) => {
  const result = await orderService.delete(req.params.id)
  return res.json({
    message: 'Delete order success',
    result
  })
}
export const getStatsController = async (req: Request, res: Response) => {
  const result = await orderService.getStats()
  return res.json({
    message: 'Get stats success',
    result
  })
}
export const getMyOrdersController = async (req: Request, res: Response) => {
  const result = await orderService.getMyOrders(req.params.id)
  return res.json({
    message: 'Get my orders success',
    result
  })
}
