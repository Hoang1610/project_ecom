import { Request, Response } from 'express'
import mediaService from '~/services/media.service'
import { getNameFromFullName } from '~/utils/file'
import path from 'path'
import sharp from 'sharp'
import fs from 'fs'
export const uploadImageController = async (req: Request, res: Response) => {
  const files: any = await mediaService.uploadImage(req)
  const result = await Promise.all(
    files.map(async (file: any) => {
      const newName = getNameFromFullName(file.newFilename)
      const uploadDir = path.resolve('uploads')
      const newPath = path.resolve(uploadDir, `${newName}sharp.jpg`)
      await sharp(file.filepath).jpeg().toFile(newPath)
      fs.unlinkSync(file.filepath)
      return {
        url: `http://localhost:3000/static/image/${newName}sharp.jpg`,
        type: 'image'
      }
    })
  )
  return res.json(result)
}
export default mediaService
