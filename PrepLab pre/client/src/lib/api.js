// Centralized API client with environment variable support

const getApiUrl = () => {
  return import.meta.env.VITE_API_URL || 'http://localhost:8787'
}

const isFeatureEnabled = (feature) => {
  const envKey = `VITE_ENABLE_${feature.toUpperCase()}`
  return import.meta.env[envKey] !== 'false'
}

export const api = {
  baseUrl: getApiUrl(),
  
  async request(endpoint, options = {}) {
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

  async startSession(preset, userEmail, meta) {
    return this.request('/api/session/start', {
      method: 'POST',
      body: JSON.stringify({ preset, userEmail, meta }),
    })
  },

  async classifyNoise(audioBlob) {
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

  async uploadPractice(sessionId, audioBlob, transcript, metrics) {
    const formData = new FormData()
    formData.append('sessionId', sessionId)
    formData.append('audio', audioBlob)
    formData.append('transcript', transcript)
    formData.append('metrics', JSON.stringify(metrics))
    
    const url = `${this.baseUrl}/api/upload-mini-practice`
    const response = await fetch(url, {
      method: 'POST',
      body: formData,
    })
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`)
    }
    
    return await response.json()
  },

  async requestTTS(text, voice = 'default') {
    if (!isFeatureEnabled('ELEVENLABS')) {
      return null
    }
    
    return this.request('/api/request-tts', {
      method: 'POST',
      body: JSON.stringify({ text, voice }),
    })
  },

  async finishSession(sessionId, storeReport, email) {
    return this.request('/api/session/finish', {
      method: 'POST',
      body: JSON.stringify({ sessionId, storeReport, email }),
    })
  },
}

export { isFeatureEnabled }

