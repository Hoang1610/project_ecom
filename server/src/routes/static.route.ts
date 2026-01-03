import { Router } from 'express'
import { imageController } from '~/controllers/static.controller'

const staticRouter = Router()
staticRouter.get('/image/:name', imageController)
export default staticRouter
