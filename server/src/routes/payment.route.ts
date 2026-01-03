import { Router } from 'express'
import { createPaymentUrl, vnpayIpn } from '~/controllers/payment.controller'
import { wrapReqHandler } from '~/utils/handler'

const paymentRoute = Router()

paymentRoute.post('/create_payment_url', wrapReqHandler(createPaymentUrl))
paymentRoute.get('/vnpay_ipn', wrapReqHandler(vnpayIpn))

export default paymentRoute
