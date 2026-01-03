import { Request, Response } from 'express'
import messageService from '~/services/message.service'
import databaseService from '~/services/database.service'
import { ObjectId } from 'mongodb'

export const sendMessageController = async (req: Request, res: Response) => {
  const result = await messageService.add(req.body)
  return res.json({
    message: 'Add message success',
    result
  })
}

export const getMessageController = async (req: Request, res: Response) => {
  const { id } = req.params
  const page = Number(req.query.page || 1)
  const limit = Number(req.query.limit || 10)
  const skip = (page - 1) * limit

  const filter: any = {
    $or: [{ sender_id: id }, { receiver_id: id }]
  }
  if (ObjectId.isValid(id)) {
    filter.$or.push({ sender_id: new ObjectId(id) })
    filter.$or.push({ receiver_id: new ObjectId(id) })
  }

  const [messages, total] = await Promise.all([
    databaseService.message().find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
    databaseService.message().countDocuments(filter)
  ])
  return res.json({
    message: 'Get messages success',
    result: {
      messages,
      total,
      page,
      limit,
      total_pages: Math.ceil(total / limit)
    }
  })
}

export const getAllMessageController = async (req: Request, res: Response) => {
  const result = await databaseService
    .message()
    .aggregate([
      {
        $sort: { created_at: -1 }
      },
      {
        $group: {
          _id: {
            $cond: { if: { $eq: ['$sender_id', 'admin'] }, then: '$receiver_id', else: '$sender_id' }
          },
          message: { $first: '$$ROOT' }
        }
      },
      {
        $replaceRoot: { newRoot: '$message' }
      },
      {
        $sort: { created_at: -1 }
      }
    ])
    .toArray()
  return res.json({
    message: 'Get all messages success',
    result
  })
}
