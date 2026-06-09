const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

class API {
  private token: string | null = localStorage.getItem('authToken')

  setToken(token: string) {
    this.token = token
    localStorage.setItem('authToken', token)
  }

  clearToken() {
    this.token = null
    localStorage.removeItem('authToken')
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    }
    if (this.token) headers['Authorization'] = `Bearer ${this.token}`

    const res = await fetch(`${API_URL}${path}`, { ...options, headers })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Request failed' }))
      if (res.status === 401) this.clearToken()
      throw new Error(err.error || `HTTP ${res.status}`)
    }
    return res.json()
  }

  auth = {
    register: (data: { email: string; password: string; username: string }) =>
      this.request<{ token: string; user: any }>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (data: { email: string; password: string }) =>
      this.request<{ token: string; user: any }>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    verifyOtp: (data: { email: string; otp: string }) =>
      this.request<{ token: string; verified: boolean }>('/auth/verify-otp', { method: 'POST', body: JSON.stringify(data) }),
    refreshToken: () =>
      this.request<{ token: string }>('/auth/refresh-token', { method: 'POST' }),
  }

  content = {
    feed: (params?: Record<string, string>) => {
      const q = params ? '?' + new URLSearchParams(params).toString() : ''
      return this.request<{ posts: any[]; pagination: any }>(`/content/feed${q}`)
    },
    trending: () => this.request<{ posts: any[] }>('/content/trending'),
    getById: (id: string) => this.request<{ post: any }>(`/content/${id}`),
    saved: () => this.request<{ posts: any[] }>('/content/saved'),
    generate: (data: any) =>
      this.request<{ post: any }>('/content/generate', { method: 'POST', body: JSON.stringify(data) }),
    createAd: (data: any) =>
      this.request<{ post: any }>('/content/create-ad', { method: 'POST', body: JSON.stringify(data) }),
    post: (id: string) =>
      this.request<{ success: boolean; user_content_id: string }>(`/content/${id}/post`, { method: 'POST' }),
    save: (id: string) =>
      this.request<{ success: boolean }>(`/content/${id}/save`, { method: 'POST' }),
    download: (id: string) =>
      this.request<{ download_url: string | null }>(`/content/${id}/download`, { method: 'POST' }),
    screenshot: (id: string) =>
      this.request<{ success: boolean }>(`/content/${id}/screenshot`, { method: 'POST' }),
  }

  user = {
    profile: () => this.request<{ user: any }>('/user/profile'),
    updateProfile: (data: any) =>
      this.request<{ user: any }>('/user/profile', { method: 'PUT', body: JSON.stringify(data) }),
    uploadLogo: (logoUrl: string) =>
      this.request<{ success: boolean; logo_url: string }>('/user/upload-logo', { method: 'POST', body: JSON.stringify({ logo_url: logoUrl }) }),
    connectWhatsApp: (data: { phone_number: string; display_name?: string }) =>
      this.request<{ success: boolean; account_id: string }>('/user/connect-whatsapp', { method: 'POST', body: JSON.stringify(data) }),
    connectTelegram: (data: { chat_id: string; username?: string }) =>
      this.request<{ success: boolean; account_id: string }>('/user/connect-telegram', { method: 'POST', body: JSON.stringify(data) }),
    performance: () => this.request<{ overview: any; posts: any[] }>('/user/performance'),
    automationRules: () => this.request<{ rules: any[] }>('/user/automation-rules'),
    saveAutomationRule: (data: any) =>
      this.request<{ success: boolean; rule: any }>('/user/automation-rules', { method: 'POST', body: JSON.stringify(data) }),
    deleteAutomationRule: (id: string) =>
      this.request<{ success: boolean }>(`/user/automation-rules/${id}`, { method: 'DELETE' }),
  }
}

export const api = new API()
