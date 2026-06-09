import { useEffect, useState } from 'react'

interface TelegramUser {
  id: number
  is_bot: boolean
  first_name: string
  last_name?: string
  username: string
  language_code?: string
  is_premium?: boolean
  photo_url?: string
  auth_date: number
  hash: string
}

declare global {
  interface Window {
    Telegram?: {
      WebApp: {
        initData: string
        initDataUnsafe: { user?: TelegramUser }
        ready: () => void
        expand: () => void
        onEvent: (eventType: string, callback: () => void) => void
        sendData: (data: string) => void
        close: () => void
      }
    }
  }
}

export function useTelegramAuth() {
  const [user, setUser] = useState<TelegramUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const webApp = window.Telegram?.WebApp
    if (!webApp) {
      setError('Not running in Telegram')
      setLoading(false)
      return
    }

    try {
      webApp.ready()
      webApp.expand()

      const telegramUser = webApp.initDataUnsafe?.user
      if (telegramUser) {
        setUser(telegramUser)
      } else {
        setError('Unable to retrieve Telegram user data')
      }
    } catch {
      setError('Failed to initialize Telegram SDK')
    }

    setLoading(false)
  }, [])

  return { user, loading, error }
}
