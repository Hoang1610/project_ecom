import { Router } from 'express'
import {
  addProductController,
  ediProductController,
  getProductDetailController,
  //   getProductController,
  getProductsController
} from '~/controllers/product.controller'
import { productAddValidator } from '~/middlewares/product.middleware'
import { wrapReqHandler } from '~/utils/handler'

const productRoute = Router()
productRoute.post('/product', productAddValidator, wrapReqHandler(addProductController))
productRoute.get('/product', wrapReqHandler(getProductsController))
productRoute.get('/product/:id', wrapReqHandler(getProductDetailController))
productRoute.put('/product/:id', productAddValidator, wrapReqHandler(ediProductController))
export default productRoute
