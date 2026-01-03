export default class Refresh_token {
  user_id: string
  token: string
  created_at: Date
  updated_at: Date

  constructor({ user_id, token, updated_at }: { user_id: string; token: string; updated_at?: Date }) {
    const date = new Date()
    this.user_id = user_id
    this.token = token
    this.created_at = new Date()
    this.created_at = date
    this.updated_at = updated_at || date
  }
}
