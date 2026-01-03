import { Router } from 'express'
import { sendMessageController, getMessageController, getAllMessageController } from '~/controllers/message.controller'
import { sendMessageValidator } from '~/middlewares/message.middleware'
import { wrapReqHandler } from '~/utils/handler'

const messageRoute = Router()
messageRoute.post('/message', sendMessageValidator, wrapReqHandler(sendMessageController))
messageRoute.get('/message', wrapReqHandler(getAllMessageController))
messageRoute.get('/message/:id', wrapReqHandler(getMessageController))
export default messageRoute
