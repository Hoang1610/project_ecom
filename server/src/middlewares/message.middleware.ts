import { checkSchema } from 'express-validator'
import validate from '~/utils/validate'

export const sendMessageValidator = validate(
  checkSchema(
    {
      sender_id: {
        optional: true,
        isMongoId: {
          errorMessage: 'Sender ID must be a valid ObjectId'
        }
      },
      receiver_id: {
        optional: true,
        isMongoId: {
          errorMessage: 'Receiver ID must be a valid ObjectId'
        }
      },
      text: {
        optional: true,
        isString: {
          errorMessage: 'Text must be a string'
        },
        trim: true
      },
      attachments: {
        optional: {
          options: { nullable: true }
        },
        isArray: {
          errorMessage: 'Attachments must be an array'
        }
      },
      'attachments.*.fileUrl': {
        isString: {
          errorMessage: 'File URL must be a string'
        }
      },
      'attachments.*.fileType': {
        isString: {
          errorMessage: 'File Type must be a string'
        }
      }
    },
    ['body']
  )
)
