import { ObjectId } from 'mongodb'
export default class Message {
  _id: ObjectId
  created_at: Date
  sender_id: ObjectId | 'admin'
  receiver_id: ObjectId | 'admin'
  text: string
  attachments:
    | [
        {
          fileUrl: String
          fileType: String
        }
      ]
    | undefined
  isRead: Boolean
  product_recommendations?: any[]
  constructor({
    sender_id,
    text,
    receiver_id,
    attachments,
    isRead = false,
    _id,
    product_recommendations
  }: {
    sender_id?: ObjectId
    text: string
    attachments?: [
      {
        fileUrl: String
        fileType: String
      }
    ]
    isRead?: Boolean
    _id?: ObjectId
    receiver_id?: ObjectId
    product_recommendations?: any[]
  }) {
    const date = new Date()
    this._id = _id || new ObjectId()
    this.sender_id = sender_id || 'admin'
    this.receiver_id = receiver_id || 'admin'
    this.text = text
    this.attachments = attachments || undefined
    this.isRead = isRead
    this.product_recommendations = product_recommendations || undefined
    this.created_at = date
  }
}
