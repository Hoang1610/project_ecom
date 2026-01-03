import { Router } from 'express'
import { uploadImageController } from '~/controllers/media.controller'
import { wrapReqHandler } from '~/utils/handler'

const mediaRouter = Router()
mediaRouter.post('/upload', wrapReqHandler(uploadImageController))
export default mediaRouter
