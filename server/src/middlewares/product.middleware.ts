import { checkSchema } from 'express-validator'
import validate from '~/utils/validate'

export const productAddValidator = validate(
  checkSchema(
    {
      name: {
        notEmpty: true,
        trim: true,
        isString: true,
        errorMessage: 'Name is required'
      },
      base_price: {
        notEmpty: true,
        isNumeric: true,
        errorMessage: 'Base price is required'
      },
      category: {
        notEmpty: true,
        trim: true,
        isString: true,
        errorMessage: 'Category is required'
      },
      description: {
        notEmpty: true,
        trim: true,
        isString: true,
        isLength: {
          options: {
            min: 1,
            max: 100
          },
          errorMessage: 'Description must be between 1 and 100 characters'
        },
        errorMessage: 'Description is required'
      },
      images: {
        notEmpty: true,
        isArray: true,
        errorMessage: 'Images is required'
      },
      ratings: {
        notEmpty: true,
        isNumeric: true,
        errorMessage: 'Ratings is required'
      },
      variants: {
        notEmpty: true,
        isArray: true,
        errorMessage: 'Variants is required'
      }
    },

    ['body']
  )
)
