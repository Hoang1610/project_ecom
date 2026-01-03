import Product from '~/models/schema/product.schema'
import databaseService from './database.service'
import { ObjectId } from 'mongodb'

const productService = {
  add: async (body: Product) => {
    const result = await databaseService.products().insertOne(
      new Product({
        ...body
      })
    )
    return result
  },
  getAll: async () => {
    const result = await databaseService.products().find().toArray()
    return result
  },
  edit: async (id: string, body: any) => {
    const result = await databaseService.products().updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          ...body,
          updated_at: new Date()
        }
      }
    )
    return result
  },
  getDetail: async (id: string) => {
    console.log(id)
    const result = await databaseService.products().findOne({ _id: new ObjectId(id) })
    return result
  }
}
export default productService
