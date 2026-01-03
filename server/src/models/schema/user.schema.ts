import { ObjectId } from 'mongodb'
import { Address } from './order.schema'
export type Role = 'customer' | 'admin' | 'staff'
export default class User {
  _id: ObjectId
  full_name: string
  email: string
  password: string
  phone: number
  address: Address
  created_at: Date
  updated_at: Date
  role: Role
  constructor({
    full_name,
    email,
    password,
    phone,
    address,
    role,
    _id
  }: {
    full_name: string
    email: string
    password: string
    phone: number
    address: Address
    role: Role
    _id?: ObjectId
  }) {
    const date = new Date()
    this._id = _id || new ObjectId()
    this.full_name = full_name
    this.email = email || ''
    this.password = password
    this.phone = phone
    this.address = address
    this.role = role || 'customer'
    this.created_at = date
    this.updated_at = date
  }
}
