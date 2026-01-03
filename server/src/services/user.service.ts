import User, { Role } from '~/models/schema/user.schema'
import databaseService from './database.service'
import { loginReqBody } from '~/models/request/user.request'
import { hashPassword } from '~/utils/cryto'
import { signToken } from '~/utils/jwt'
import { TokenType } from '~/constants/enums'
import Refresh_token from '~/models/schema/refreshToken.schema'
import { Address } from '~/models/schema/order.schema'
import { ObjectId } from 'mongodb'
const signAccessToken = async ({
  user_id,
  role,
  full_name,
  phone,
  address
}: {
  user_id: string
  role: Role
  full_name: string
  phone: number
  address: Address
}) => {
  return await signToken({
    payload: {
      user_id,
      role,
      full_name,
      phone,
      token_type: TokenType.AccessToken,
      address
    },
    options: {
      expiresIn: process.env.JWT_AT_EXP as any
    }
  })
}
const signRefreshToken = async (user_id: string, role: Role, exp?: number) => {
  if (exp) {
    return await signToken({
      payload: {
        user_id,
        role,
        token_type: TokenType.RefreshToken,
        exp
      }
    })
  } else {
    return await signToken({
      payload: {
        user_id,
        role,
        token_type: TokenType.RefreshToken
      },
      options: {
        expiresIn: process.env.JWT_RT_EXP as any
      }
    })
  }
}

const createTokens = async ({
  user_id,
  role,
  expRT,
  phone,
  full_name,
  address
}: {
  user_id: string
  role: Role
  expRT?: number
  phone: number
  full_name: string
  address: Address
}) => {
  const [access_token, refresh_token] = await Promise.all([
    signAccessToken({ user_id, role, full_name, phone, address }),
    signRefreshToken(user_id, role, expRT)
  ])
  return {
    access_token,
    refresh_token
  }
}
const userService = {
  login: async (body: loginReqBody) => {
    const user = await databaseService.users().findOne({ ...body, password: hashPassword(body.password) })
    if (user) {
      const userId = user._id.toString()
      const role = user.role

      // Create tokens
      const token = await createTokens({
        user_id: userId,
        role,
        phone: user.phone,
        full_name: user.full_name,
        address: user.address
      })

      // Save refresh token to database
      const refresh_token = new Refresh_token({ user_id: userId, token: token.refresh_token })
      await databaseService.refresh_tokens().insertOne(refresh_token)

      // Return tokens to client
      return token

      // null if user does not exist
    } else throw new Error('Phone or password is incorrect')
  },
  register: async (body: User) => {
    const id = new ObjectId()
    await databaseService.users().insertOne(
      new User({
        ...body,
        _id: id,
        password: hashPassword(body.password),
        role: 'customer'
      })
    )
    const [access_token, refresh_token] = await Promise.all([
      signAccessToken({
        user_id: id.toString(),
        role: 'customer',
        full_name: body.full_name,
        phone: body.phone,
        address: body.address
      }),
      signRefreshToken(body.email, 'customer')
    ])
    await databaseService.refresh_tokens().insertOne(new Refresh_token({ user_id: body.email, token: refresh_token }))
    return {
      access_token,
      refresh_token
    }
  },
  get: async (id: string) => {
    const result = await databaseService
      .users()
      .findOne({ _id: new ObjectId(id) }, { projection: { password: 0, refresh_token: 0 } })
    return result
  }
}
export default userService
