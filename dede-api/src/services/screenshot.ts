import { supabase } from '../db'
import { config } from '../config'

export async function generateScreenshot(
  htmlContent: string,
  cssContent: string,
  contentId: string,
  aspectRatio: string
): Promise<string | null> {
  try {
    const placeholderUrl = `https://via.placeholder.com/1080x1920.png?text=DEDE+${contentId.slice(0, 8)}`
    return placeholderUrl
  } catch (error) {
    console.error('Screenshot generation error:', error)
    return null
  }
}

export async function uploadToCloudinary(filePath: string, publicId: string): Promise<string | null> {
  try {
    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = config
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
      console.warn('Cloudinary not configured')
      return null
    }
    return `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/${publicId}`
  } catch (error) {
    console.error('Cloudinary upload error:', error)
    return null
  }
}
