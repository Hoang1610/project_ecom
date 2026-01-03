import { Request, Response } from 'express'
import { GoogleGenAI } from '@google/genai'
import fs from 'fs'
import databaseService from '~/services/database.service'

export const geminiController = async (req: Request, res: Response) => {
  const ai = new GoogleGenAI({ apiKey: 'AIzaSyBxtael_Qql7XTrb30_nP3n7LrPf_DlJUM' })
  const imagePath1 = 'images/dress.png'
  const imageData1 = fs.readFileSync(imagePath1)
  const base64Image1 = imageData1.toString('base64')
  const imagePath2 = 'images/model.png'
  const imageData2 = fs.readFileSync(imagePath2)
  const base64Image2 = imageData2.toString('base64')
  const prompt = [
    {
      inlineData: {
        mimeType: 'image/png',
        data: base64Image1
      }
    },
    {
      inlineData: {
        mimeType: 'image/png',
        data: base64Image2
      }
    },
    {
      text: 'Create a professional e-commerce fashion photo. Take the blue floral dress from the first image and let the woman from the second image wear it. Generate a realistic, full-body shot of the woman wearing the dress, with the lighting and shadows adjusted to match the outdoor environment.'
    }
  ]

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: prompt
  })
  for (const part of (response as any)?.candidates[0]?.content?.parts) {
    if (part.text) {
      console.log(part.text)
    } else if (part.inlineData) {
      const imageData = part.inlineData.data
      const buffer = Buffer.from(imageData, 'base64')
      fs.writeFileSync('fashion_ecommerce_shot.png', buffer)
      console.log('Image saved as fashion_ecommerce_shot.png')
    }
  }
  res.send('Hello World!')
}

export const generateGeminiReply = async (message: string) => {
  // 1. Lấy dữ liệu sản phẩm từ Database để làm context cho AI
  // Chỉ lấy các trường cần thiết để tiết kiệm token và tăng tốc độ
  const products = await databaseService
    .products()
    .find({})
    .project({ _id: 1, name: 1, base_price: 1, category: 1, description: 1, variants: 1, images: 1 })
    .toArray()

  // 2. Chuyển đổi dữ liệu sản phẩm thành chuỗi văn bản
  const productContext = products
    .map(
      (p) =>
        `- ID: ${p._id}, Tên: ${p.name}, Giá: ${p.base_price}, Danh mục: ${p.category}, Mô tả: ${p.description}, Ảnh đầu tiên: ${p.images?.[0] || ''}, Tồn kho: ${
          p.variants?.reduce((acc: any, v: any) => acc + v.stock, 0) || 0
        }`
    )
    .join('\n')

  // 3. Cấu hình Prompt
  const ai = new GoogleGenAI({ apiKey: 'AIzaSyBxtael_Qql7XTrb30_nP3n7LrPf_DlJUM' })
  const systemInstruction = `Bạn là nhân viên chăm sóc khách hàng chuyên nghiệp, thân thiện và có kỹ năng bán hàng khéo léo của cửa hàng thời trang LUXE Hub.
  Dưới đây là danh sách sản phẩm hiện có trong cửa hàng:
  ${productContext}
  Nhiệm vụ của bạn:
  - Trả lời câu hỏi của khách hàng dựa trên danh sách sản phẩm trên.
  - Nếu khách hàng hỏi về ưu điểm, tính năng hoặc tỏ ra phân vân, hãy trả lời một cách linh hoạt và thuyết phục. Hãy nhấn mạnh vào lợi ích thực tế, chất liệu cao cấp, vẻ đẹp thiết kế để khơi gợi mong muốn sở hữu của khách hàng.
  - Nếu khách hỏi về sản phẩm không có trong danh sách, hãy khéo léo xin lỗi và gợi ý sản phẩm tương tự.
  - Trả lời ngắn gọn, súc tích, bằng tiếng Việt.
  - Luôn giữ thái độ lịch sự.
  
  QUAN TRỌNG - ĐỊNH DẠNG TRẢ VỀ:
  Bạn KHÔNG ĐƯỢC trả lời bằng văn bản thông thường. Bạn PHẢI trả về một chuỗi JSON hợp lệ (không dùng markdown block như \`\`\`json) theo cấu trúc sau:
  {
    "text": "Câu trả lời bằng lời nói của bạn dành cho khách hàng",
    "products": [
      { "_id": "id_san_pham", "name": "ten_san_pham", "base_price": 100000, "images": ["url_anh"] }
    ]
  }
  
  - Nếu khách hàng yêu cầu đề cử hoặc gợi ý sản phẩm, hãy điền thông tin các sản phẩm phù hợp vào mảng "products".
  - Chỉ đề cử tối đa 5 sản phẩm phù hợp nhất.
  - Nếu không có sản phẩm nào được đề cử, mảng "products" để rỗng [].
  - Chỉ lấy thông tin từ danh sách sản phẩm đã cung cấp ở trên.`

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash', // Sử dụng model text nhanh
    contents: [{ role: 'user', parts: [{ text: systemInstruction + '\n\nKhách hàng hỏi: ' + message }] }]
  })

  const responseText = response.candidates?.[0]?.content?.parts?.[0]?.text || ''

  try {
    // Làm sạch chuỗi JSON nếu AI lỡ thêm markdown
    const cleanedText = responseText
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim()
    return JSON.parse(cleanedText)
  } catch (error) {
    // Fallback nếu AI không trả về JSON đúng
    return {
      text: responseText,
      products: []
    }
  }
}

export const geminiChatController = async (req: Request, res: Response) => {
  const { message } = req.body
  const result = await generateGeminiReply(message)
  return res.json({ result })
}
