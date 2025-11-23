// Centralized API client with environment variable support

const getApiUrl = () => {
  return import.meta.env.VITE_API_URL || 'http://localhost:8787'
}

const isFeatureEnabled = (feature: string) => {
  const envKey = `VITE_ENABLE_${feature.toUpperCase()}`
  return import.meta.env[envKey] !== 'false'
}

export const api = {
  baseUrl: getApiUrl(),
  
  async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseUrl}${endpoint}`
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      })
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error)
      throw error
    }
  },

  async startSession(preset: string, userEmail: string | null, meta: Record<string, any>) {
    return this.request('/api/session/start', {
      method: 'POST',
      body: JSON.stringify({ preset, userEmail, meta }),
    })
  },

  async classifyNoise(audioBlob: Blob) {
    const formData = new FormData()
    formData.append('audio', audioBlob)
    
    const url = `${this.baseUrl}/api/classify-noise`
    const response = await fetch(url, {
      method: 'POST',
      body: formData,
    })
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`)
    }
    
    return await response.json()
  },

  async requestTTS(text: string, voice = 'default', style = 'default') {
    try {
      return await this.request('/api/request-tts', {
        method: 'POST',
        body: JSON.stringify({ text, voice, style }),
      })
    } catch (error) {
      console.warn('TTS request failed, will use fallback:', error)
      return null // Fallback to browser TTS
    }
  },

  async sendReport(sessionId: string, reportHtml: string, toEmail: string) {
    return this.request('/api/send-report', {
      method: 'POST',
      body: JSON.stringify({ sessionId, reportHtml, toEmail }),
    })
  },

  async finishSession(sessionId: string, storeReport: boolean, email: string) {
    return this.request('/api/session/finish', {
      method: 'POST',
      body: JSON.stringify({ sessionId, storeReport, email }),
    })
  },
}

export { isFeatureEnabled }

