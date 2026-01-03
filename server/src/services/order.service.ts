import Order from '~/models/schema/order.schema'
import databaseService from './database.service'
import { ObjectId } from 'mongodb'
import { get } from 'http'

const orderService = {
  add: async (body: any) => {
    const id = new ObjectId()
    const result: any = await databaseService.orders().insertOne(
      new Order({
        ...body,
        _id: id,
        user_id: new ObjectId(body.user_id),
        productsOrder: body.productsOrder.map((item: any) => ({
          product_id: new ObjectId(item.product_id),
          quantity: item.quantity,
          size: item.size,
          color: item.color
        }))
      })
    )
    // Cập nhật (trừ) tồn kho của sản phẩm
    for (const item of body.productsOrder) {
      if (item.size && item.color) {
        const result = await databaseService.products().updateOne(
          {
            _id: new ObjectId(item.product_id),
            'variants.options.size': Number(item.size),
            'variants.options.color': item.color
          },
          {
            $inc: { 'variants.$.stock': -item.quantity }
          }
        )
      }
    }

    result.id = id.toString()
    return result
  },
  getAll: async ({ page, limit }: { page: number; limit: number }) => {
    const skip = (page - 1) * limit
    const [orders, total] = await Promise.all([
      databaseService.orders().find().sort({ _id: -1 }).skip(skip).limit(limit).toArray(),
      databaseService.orders().countDocuments()
    ])
    return { orders, total }
  },
  edit: async (id: string, body: any) => {
    const updateData = { ...body }
    if (body.user_id) updateData.user_id = new ObjectId(body.user_id)
    if (body.productsOrder) {
      updateData.productsOrder = body.productsOrder.map((item: any) => ({
        product_id: new ObjectId(item.product_id),
        quantity: item.quantity,
        size: item.size,
        color: item.color
      }))
    }

    const result = await databaseService.orders().updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          ...updateData,
          updated_at: new Date()
        }
      }
    )
    return result
  },
  delete: async (id: string) => {
    const result = await databaseService.orders().deleteOne({ _id: new ObjectId(id) })
    return result
  },
  getDetail: async (id: string) => {
    const result = await databaseService
      .orders()
      .aggregate([
        {
          $match: {
            _id: new ObjectId(id)
          }
        },
        {
          $lookup: {
            from: 'product',
            localField: 'productsOrder.product_id',
            foreignField: '_id',
            as: 'product_detail'
          }
        }
      ])
      .toArray()
    return result
  },
  getStats: async () => {
    const result = await databaseService
      .orders()
      .aggregate([
        {
          $match: {
            $expr: {
              $and: [
                {
                  $eq: [
                    {
                      $month: '$order_date'
                    },
                    1
                  ]
                },
                {
                  $eq: [
                    {
                      $year: '$order_date'
                    },
                    2026
                  ]
                }
              ]
            }
          }
        },
        {
          $facet: {
            stats: [
              {
                $group: {
                  _id: null,
                  total_amount: {
                    $sum: '$total_amount'
                  },
                  pending_count: {
                    $sum: {
                      $cond: [
                        {
                          $eq: ['$shipping_status', 'pending']
                        },
                        1,
                        0
                      ]
                    }
                  },
                  unique_users: {
                    $addToSet: '$user_id'
                  }
                }
              },
              {
                $project: {
                  _id: 0,
                  total_amount: 1,
                  pending_count: 1,
                  total_unique_users: {
                    $size: '$unique_users'
                  }
                }
              }
            ],
            topProducts: [
              {
                $unwind: '$productsOrder'
              },
              {
                $group: {
                  _id: '$productsOrder.product_id',
                  totalQuantity: {
                    $sum: '$productsOrder.quantity'
                  }
                }
              },
              {
                $sort: {
                  totalQuantity: -1
                }
              },
              {
                $limit: 10
              },
              {
                $addFields: {
                  convertedId: {
                    $toObjectId: '$_id'
                  }
                }
              },
              {
                $lookup: {
                  from: 'product',
                  localField: 'convertedId',
                  foreignField: '_id',
                  as: 'productInfo'
                }
              },
              {
                $unwind: '$productInfo'
              },
              {
                $project: {
                  _id: 1,
                  totalQuantity: 1,
                  name: '$productInfo.name',
                  images: '$productInfo.images',
                  category: '$productInfo.category'
                }
              }
            ]
          }
        },
        {
          $project: {
            summary: {
              $arrayElemAt: ['$stats', 0]
            },
            topProducts: 1
          }
        }
      ])
      .toArray()
    return result[0]
  },
  getMyOrders: async (id: string) => {
    const result = await databaseService
      .orders()
      .aggregate([
        {
          $match: {
            user_id: new ObjectId('694bf47a810186b27de8d242')
          }
        },
        {
          $lookup: {
            from: 'product',
            localField: 'productsOrder.product_id',
            foreignField: '_id',
            as: 'productDetails'
          }
        },
        {
          $addFields: {
            productsOrder: {
              $map: {
                input: '$productsOrder',
                as: 'item',
                in: {
                  quantity: '$$item.quantity',
                  productInfo: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: '$productDetails',
                          as: 'pd',
                          cond: {
                            $eq: [
                              '$$pd._id',
                              {
                                $toObjectId: '$$item.product_id'
                              }
                            ]
                          }
                        }
                      },
                      0
                    ]
                  }
                }
              }
            }
          }
        },
        {
          $project: {
            _id: 1,
            user_id: 1,
            order_date: 1,
            total_amount: 1,
            shipping_status: 1,
            productsOrder: {
              $map: {
                input: '$productsOrder',
                as: 'obj',
                in: {
                  _id: '$$obj.productInfo._id',
                  quantity: '$$obj.quantity',
                  name: '$$obj.productInfo.name',
                  images: '$$obj.productInfo.images',
                  category: '$$obj.productInfo.category',
                  base_price: '$$obj.productInfo.base_price'
                }
              }
            }
          }
        }
      ])
      .toArray()
    return result
  }
}
export default orderService
