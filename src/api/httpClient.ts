const BASE_URL = 'http://localhost:8000'

class HttpClient {
  private accessToken: string | null = null

  setToken(token: string) {
    this.accessToken = token
  }

  clearToken() {
    this.accessToken = null
  }

  private async fetch(url: string, options: RequestInit = {}) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    }
    if (this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`
    }
    const res = await fetch(`${BASE_URL}${url}`, { ...options, headers })
    if (!res.ok) {
      const text = await res.text()
      throw new Error(text)
    }
    return res.json()
  }

  post(url: string, body: unknown) {
    return this.fetch(url, { method: 'POST', body: JSON.stringify(body) })
  }

  get(url: string) {
    return this.fetch(url)
  }

  delete(url: string) {
    return this.fetch(url, { method: 'DELETE' })
  }
}

export const api = new HttpClient()
