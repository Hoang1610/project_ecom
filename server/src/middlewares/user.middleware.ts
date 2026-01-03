import { checkSchema } from 'express-validator'
import databaseService from '~/services/database.service'
import validate from '~/utils/validate'

export const registerValidator = validate(
  checkSchema(
    {
      full_name: {
        trim: true,
        isLength: {
          options: {
            min: 1,
            max: 100
          },
          errorMessage: 'Full_name must be between 1 and 100 characters'
        }
      },
      phone: {
        isMobilePhone: {
          options: ['vi-VN'],
          errorMessage: 'Phone must be a valid Vietnamese phone number'
        },
        custom: {
          options: async (value, { req }) => {
            if (await databaseService.users().findOne({ phone: value })) {
              throw new Error('Phone number already exists')
            }
            return true
          }
        }
      },
      password: {
        notEmpty: true,
        trim: true,
        isString: true
      }
    },
    ['body']
  )
)

export const loginValidator = validate(
  checkSchema(
    {
      password: {
        notEmpty: true,
        trim: true,
        isString: true
      },
      phone: {
        isMobilePhone: {
          options: ['vi-VN'],
          errorMessage: 'Phone must be a valid Vietnamese phone number'
        }
      }
    },

    ['body']
  )
)
