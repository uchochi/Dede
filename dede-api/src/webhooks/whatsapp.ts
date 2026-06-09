import { Router, Request, Response } from 'express'
import { supabase } from '../db'

const router = Router()

router.post('/whatsapp/webhook', async (req: Request, res: Response) => {
  try {
    const { phone_number, message_id, status } = req.body

    const { error } = await supabase
      .from('user_content')
      .update({ posted_message_id: message_id })
      .eq('posted_message_id', message_id)

    if (error) {
      console.error('WhatsApp webhook error:', error)
    }

    return res.json({ success: true })
  } catch (error) {
    console.error('WhatsApp webhook error:', error)
    return res.status(500).json({ error: 'Webhook processing failed' })
  }
})

export default router
