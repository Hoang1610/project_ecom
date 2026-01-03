import { Request, Response } from 'express'
import moment from 'moment'
import crypto from 'crypto'
import qs from 'qs'
import { ObjectId } from 'mongodb'
import databaseService from '~/services/database.service'

const vnp_TmnCode = '5AS073AT' // Lấy từ VNPay Sandbox
const vnp_HashSecret = '6LOM1EZ4ZUVN1X6BO0PMVGJXQDIS1Z9I' // Lấy từ VNPay Sandbox
const vnp_Url = 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html'
const vnp_ReturnUrl = 'http://localhost:5173/checkout' // URL frontend nhận kết quả

export const createPaymentUrl = async (req: Request, res: Response) => {
  const { amount, orderId, orderInfo } = req.body
  const ipAddr = req.headers['x-forwarded-for'] || req.socket.remoteAddress

  const date = new Date()
  const createDate = moment(date).format('YYYYMMDDHHmmss')

  let vnp_Params: any = {}
  vnp_Params['vnp_Version'] = '2.1.0'
  vnp_Params['vnp_Command'] = 'pay'
  vnp_Params['vnp_TmnCode'] = vnp_TmnCode
  vnp_Params['vnp_Locale'] = 'vn'
  vnp_Params['vnp_CurrCode'] = 'VND'
  // Thêm thời gian vào mã giao dịch để đảm bảo tính duy nhất (tránh lỗi "Giao dịch đã tồn tại")
  vnp_Params['vnp_TxnRef'] = `${orderId}_${moment(date).format('DDHHmmss')}`
  vnp_Params['vnp_OrderInfo'] = orderInfo || 'Thanh toan don hang LUXE'
  vnp_Params['vnp_OrderType'] = 'other'
  vnp_Params['vnp_Amount'] = amount * 100
  vnp_Params['vnp_ReturnUrl'] = vnp_ReturnUrl
  vnp_Params['vnp_IpAddr'] = ipAddr
  vnp_Params['vnp_CreateDate'] = createDate

  vnp_Params = sortObject(vnp_Params)

  const signData = qs.stringify(vnp_Params, { encode: false })
  const hmac = crypto.createHmac('sha512', vnp_HashSecret)
  const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex')
  vnp_Params['vnp_SecureHash'] = signed

  const paymentUrl = vnp_Url + '?' + qs.stringify(vnp_Params, { encode: false })

  return res.json({ result: paymentUrl })
}

export const vnpayIpn = async (req: Request, res: Response) => {
  let vnp_Params = req.query
  const secureHash = vnp_Params['vnp_SecureHash']

  delete vnp_Params['vnp_SecureHash']
  delete vnp_Params['vnp_SecureHashType']

  vnp_Params = sortObject(vnp_Params)
  const signData = qs.stringify(vnp_Params, { encode: false })
  const hmac = crypto.createHmac('sha512', vnp_HashSecret)
  const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex')

  if (secureHash === signed) {
    let orderId = vnp_Params['vnp_TxnRef']
    // Tách bỏ phần hậu tố thời gian để lấy ID đơn hàng gốc
    if (typeof orderId === 'string' && orderId.includes('_')) {
      orderId = orderId.split('_')[0]
    }
    console.log(orderId)
    const rspCode = vnp_Params['vnp_ResponseCode']
    if (rspCode === '00') {
      await databaseService
        .orders()
        .updateOne({ _id: new ObjectId(orderId as any) }, { $set: { payment_status: 'paid' } })
      res.status(200).json({ RspCode: '00', Message: 'Success' })
    } else {
      res.status(200).json({ RspCode: '00', Message: 'Success' })
    }
  } else {
    res.status(200).json({ RspCode: '97', Message: 'Fail checksum' })
  }
}

function sortObject(obj: any) {
  const sorted: any = {}
  const keys = Object.keys(obj).sort()

  for (const key of keys) {
    // Encode key và value đúng chuẩn, truy xuất obj bằng key gốc
    sorted[encodeURIComponent(key)] = encodeURIComponent(obj[key]).replace(/%20/g, '+')
  }
  return sorted
}
