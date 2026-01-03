import { ObjectId } from 'mongodb'
export interface productOrder {
  product_id: ObjectId
  quantity: number
  size: string
  color: string
}
export type Shipping_status = 'pending' | 'shipped' | 'delivered' | 'cancelled'
export type Payment_status = 'pending' | 'paid' | 'cancelled'
export interface Address {
  province: string
  district: string
  street: string
}
export default class Order {
  _id: ObjectId
  user_id: ObjectId
  order_date: Date
  productsOrder: productOrder[]
  total_amount: number
  shipping_status: Shipping_status
  payment_status: Payment_status
  shipping_address: Address
  updated_at: Date

  constructor({
    user_id,
    total_amount,
    shipping_status,
    payment_status,
    shipping_address,
    productsOrder,
    _id
  }: {
    user_id: ObjectId
    total_amount: number
    shipping_status: Shipping_status
    payment_status: Payment_status
    shipping_address: Address
    productsOrder: productOrder[]
    _id?: ObjectId
  }) {
    const date = new Date()
    this._id = _id || new ObjectId()
    this.user_id = user_id
    this.productsOrder = productsOrder
    this.total_amount = total_amount
    this.shipping_status = shipping_status
    this.payment_status = payment_status
    this.shipping_address = shipping_address
    this.order_date = date
    this.updated_at = date
  }
}
