import { createContext, useContext, useState } from 'react'
import { api } from './api'

const SessionContext = createContext()

export function SessionProvider({ children }) {
  const [sessionId, setSessionId] = useState(null)
  const [sessionData, setSessionData] = useState({})

  const startSession = async (preset, userEmail = null, meta = {}) => {
    try {
      const data = await api.startSession(preset, userEmail, meta)
      setSessionId(data.sessionId)
      return data.sessionId
    } catch (error) {
      console.error('Failed to start session (using local fallback):', error)
      // Fallback: generate local session ID - don't throw, just continue
      const localId = `local-${Date.now()}`
      setSessionId(localId)
      return localId
    }
  }

  const updateSessionData = (key, value) => {
    setSessionData(prev => ({ ...prev, [key]: value }))
  }

  return (
    <SessionContext.Provider value={{ sessionId, sessionData, startSession, updateSessionData }}>
      {children}
    </SessionContext.Provider>
  )
}

export function useSession() {
  const context = useContext(SessionContext)
  if (!context) {
    throw new Error('useSession must be used within SessionProvider')
  }
  return context
}

