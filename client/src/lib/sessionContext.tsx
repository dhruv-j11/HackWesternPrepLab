import { createContext, useContext, useState, ReactNode } from 'react'
import { api } from './api'

interface SessionContextType {
  sessionId: string | null
  sessionData: Record<string, any>
  startSession: (preset: string, userEmail?: string | null, meta?: Record<string, any>) => Promise<string>
  updateSessionData: (key: string, value: any) => void
}

const SessionContext = createContext<SessionContextType | undefined>(undefined)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [sessionData, setSessionData] = useState<Record<string, any>>({})

  const startSession = async (preset: string, userEmail: string | null = null, meta: Record<string, any> = {}) => {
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

  const updateSessionData = (key: string, value: any) => {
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

