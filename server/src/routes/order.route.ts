import { Router } from 'express'
import {
  addOrderController,
  editOrderController,
  getOrdersController,
  deleteOrderController,
  getOrderDetailController,
  getStatsController,
  getMyOrdersController
} from '~/controllers/order.controller'
import { createOrderValidator, orderIdValidator, updateOrderValidator } from '~/middlewares/order.middleware'
import { wrapReqHandler } from '~/utils/handler'

const orderRoute = Router()
orderRoute.post('/order', createOrderValidator, wrapReqHandler(addOrderController))
orderRoute.get('/order', wrapReqHandler(getOrdersController))
orderRoute.get('/order/:id', orderIdValidator, wrapReqHandler(getOrderDetailController))
orderRoute.put('/order/:id', orderIdValidator, updateOrderValidator, wrapReqHandler(editOrderController))
orderRoute.delete('/order/:id', orderIdValidator, wrapReqHandler(deleteOrderController))
orderRoute.get('/stats', wrapReqHandler(getStatsController))
orderRoute.get('/my_order/:id', wrapReqHandler(getMyOrdersController))
export default orderRoute
