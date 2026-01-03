import { Request } from 'express'
import formidable from 'formidable'
import path from 'path'
const mediaService = {
  uploadImage: (req: Request) => {
    const form = formidable({
      uploadDir: path.resolve('uploads'),
      maxFiles: 10,
      keepExtensions: true,
      maxFileSize: 3000 * 1024,
      maxTotalFileSize: 100 * 1024 * 1024,
      filter: function ({ name, originalFilename, mimetype }) {
        const valid = name === 'images' && Boolean(mimetype?.includes('image/'))
        if (!valid) {
          form.emit('error' as any, new Error('File type is not valid') as any)
        }
        return valid
      }
    })
    return new Promise((resolve, reject) => {
      form.parse(req, (err, fields, files: any) => {
        if (err) {
          return reject(err)
        }
        if (!Boolean(files.images)) {
          return reject(new Error('File is empty'))
        }
        resolve(files.images)
      })
    })
  }
}
export default mediaService
