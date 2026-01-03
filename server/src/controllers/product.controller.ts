import { Request, Response } from 'express'
import databaseService from '~/services/database.service'
import productService from '~/services/product.service'

export const addProductController = async (req: Request, res: Response) => {
  const result = await productService.add(req.body)
  return res.json({
    message: 'Add product success',
    result
  })
}
export const getProductsController = async (req: Request, res: Response) => {
  const page = Number(req.query.page || 1)
  const limit = Number(req.query.limit || 10)
  const skip = (page - 1) * limit

  // Xử lý Filter theo Category
  const { category, sort, name, min_price, max_price } = req.query
  const filter: any = {}
  if (category && category !== 'all') {
    filter.category = { $in: (category as string).split(',') }
  }

  if (name) {
    filter.name = { $regex: name, $options: 'i' } // Tìm kiếm gần đúng, không phân biệt hoa thường
  }

  // Xử lý Filter theo Price Range
  if (min_price || max_price) {
    filter.base_price = {}
    if (min_price) filter.base_price.$gte = Number(min_price)
    if (max_price) filter.base_price.$lte = Number(max_price)
  }

  // Xử lý Sort
  let sortCondition: any = { created_at: -1 }
  if (sort === 'price-asc') {
    sortCondition = { base_price: 1 }
  } else if (sort === 'price-desc') {
    sortCondition = { base_price: -1 }
  }

  const [products, total] = await Promise.all([
    databaseService.products().find(filter).sort(sortCondition).skip(skip).limit(limit).toArray(),
    databaseService.products().countDocuments(filter)
  ])
  return res.json({
    message: 'Get products success',
    result: {
      products,
      total
    }
  })
}
export const ediProductController = async (req: Request, res: Response) => {
  const result = await productService.edit(req.params.id, req.body)
  return res.json({
    message: 'Edit products success',
    result
  })
}
export const getProductDetailController = async (req: Request, res: Response) => {
  const result = await productService.getDetail(req.params.id)
  return res.json({
    message: 'Get product detail success',
    result
  })
}
