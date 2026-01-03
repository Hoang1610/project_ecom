import { ObjectId } from 'mongodb'
interface variants {
  options: { size: number; color: string }
  stock: number
}
export type category = 'Pants' | 'shoes' | 'accessories' | 'tops'
export default class Product {
  name: string
  base_price: number
  description: string

  // Biến thể sản phẩm (Size, Màu sắc)
  variants: variants[]
  images: string[]
  ratings: number
  created_at: Date
  updated_at: Date
  category: category
  _id: ObjectId
  constructor({
    base_price,
    category,
    description,
    images,
    name,
    ratings,
    variants
  }: {
    name: string
    category: category
    base_price: number
    description: string
    variants: variants[]
    images: string[]
    ratings: number
    created_at: Date
    updated_at: Date
  }) {
    const date = new Date()
    this._id = new ObjectId()
    this.name = name
    this.base_price = base_price
    this.category = category
    this.description = description
    this.images = images
    this.ratings = ratings
    this.variants = variants
    this.created_at = date
    this.updated_at = date
  }
}
