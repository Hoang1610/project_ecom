import { Router } from 'express'
import { geminiChatController, geminiController } from '~/controllers/gemini.controller'
import { wrapReqHandler } from '~/utils/handler'

const geminiRoute = Router()
geminiRoute.get('/gemini', wrapReqHandler(geminiController))
geminiRoute.post('/gemini_res', wrapReqHandler(geminiChatController))
export default geminiRoute
