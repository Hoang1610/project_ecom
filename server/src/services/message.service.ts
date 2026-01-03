import Message from '~/models/schema/message.shema'
import databaseService from './database.service'
import { ObjectId } from 'mongodb'

const messageService = {
  add: async (body: Message) => {
    const result = await databaseService.message().insertOne(new Message(body))
    return result
  }
}
export default messageService
