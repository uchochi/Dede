const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

class BackendAPI {
  private token: string | null = null

  constructor() {
    this.token = localStorage.getItem('authToken')
  }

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

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`
    }

    const response = await fetch(`${API_URL}${path}`, { ...options, headers })
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }))
      throw new Error(error.error || `HTTP ${response.status}`)
    }

    return response.json()
  }

  auth = {
    telegram: (data: any) =>
      this.request<{ token: string; user: any }>('/auth/telegram', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  }

  content = {
    feed: (params?: Record<string, string>) => {
      const query = params ? '?' + new URLSearchParams(params).toString() : ''
      return this.request<{ posts: any[]; pagination: any }>(`/content/feed${query}`)
    },
    trending: () => this.request<{ posts: any[] }>('/content/trending'),
    getById: (id: string) => this.request<{ post: any }>(`/content/${id}`),
    generate: (data: any) =>
      this.request<{ post: any }>('/content/generate', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    post: (id: string) =>
      this.request<{ success: boolean; user_content_id: string }>(`/content/${id}/post`, {
        method: 'POST',
      }),
    save: (id: string) =>
      this.request<{ success: boolean }>(`/content/${id}/save`, { method: 'POST' }),
    download: (id: string) =>
      this.request<{ download_url: string | null }>(`/content/${id}/download`, { method: 'POST' }),
  }

  user = {
    profile: () => this.request<{ user: any }>('/user/profile'),
    performance: () => this.request<{ overview: any; posts: any[] }>('/user/performance'),
    uploadLogo: (logoUrl: string) =>
      this.request<{ success: boolean; logo_url: string }>('/user/upload-logo', {
        method: 'POST',
        body: JSON.stringify({ logo_url: logoUrl }),
      }),
    automationRules: () => this.request<{ rules: any[] }>('/user/automation-rules'),
    saveAutomationRule: (data: any) =>
      this.request<{ success: boolean; rule: any }>('/user/automation-rules', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  }
}

export const api = new BackendAPI()
