import { Router } from 'express'
import { getUserController, loginController, registerController } from '~/controllers/user.controller'
import { loginValidator, registerValidator } from '~/middlewares/user.middleware'
import { wrapReqHandler } from '~/utils/handler'

const userRoute = Router()
userRoute.post('/register', registerValidator, wrapReqHandler(registerController))
userRoute.post('/login', loginValidator, wrapReqHandler(loginController))
userRoute.get('/users/:id', wrapReqHandler(getUserController))
export default userRoute
