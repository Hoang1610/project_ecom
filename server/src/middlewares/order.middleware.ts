import { checkSchema } from 'express-validator'
import validate from '~/utils/validate'

export const createOrderValidator = validate(
  checkSchema(
    {
      user_id: {
        notEmpty: {
          errorMessage: 'User ID is required'
        },
        isMongoId: {
          errorMessage: 'User ID must be a valid ObjectId'
        }
      },
      productsOrder: {
        isArray: {
          options: { min: 1 },
          errorMessage: 'Products order must be a non-empty array'
        }
      },
      'productsOrder.*.product_id': {
        isMongoId: {
          errorMessage: 'Product ID must be a valid ObjectId'
        }
      },
      'productsOrder.*.quantity': {
        isInt: {
          options: { min: 1 },
          errorMessage: 'Quantity must be at least 1'
        }
      },
      total_amount: {
        isFloat: {
          options: { min: 0 },
          errorMessage: 'Total amount must be a positive number'
        }
      },
      shipping_status: {
        notEmpty: {
          errorMessage: 'Shipping status is required'
        },
        isIn: {
          options: [['pending', 'shipped', 'delivered', 'cancelled']],
          errorMessage: 'Invalid shipping status'
        }
      },
      payment_status: {
        notEmpty: {
          errorMessage: 'Payment status is required'
        },
        isIn: {
          options: [['pending', 'paid', 'cancelled']],
          errorMessage: 'Invalid payment status'
        }
      },
      shipping_address: {
        notEmpty: {
          errorMessage: 'Shipping address is required'
        }
      },
      'shipping_address.province': {
        notEmpty: {
          errorMessage: 'Province is required'
        },
        isString: {
          errorMessage: 'Province must be a string'
        }
      },
      'shipping_address.district': {
        notEmpty: {
          errorMessage: 'District is required'
        },
        isString: {
          errorMessage: 'District must be a string'
        }
      },
      'shipping_address.street': {
        notEmpty: {
          errorMessage: 'Street is required'
        },
        isString: {
          errorMessage: 'Street must be a string'
        }
      }
    },
    ['body']
  )
)

export const updateOrderValidator = validate(
  checkSchema(
    {
      shipping_status: {
        optional: true,
        isIn: {
          options: [['pending', 'shipped', 'delivered', 'cancelled']],
          errorMessage: 'Invalid shipping status'
        }
      },
      payment_status: {
        optional: true,
        isIn: {
          options: [['pending', 'paid', 'cancelled']],
          errorMessage: 'Invalid payment status'
        }
      }
    },
    ['body']
  )
)

export const orderIdValidator = validate(
  checkSchema(
    {
      id: {
        isMongoId: {
          errorMessage: 'Order ID must be a valid ObjectId'
        }
      }
    },
    ['params']
  )
)
