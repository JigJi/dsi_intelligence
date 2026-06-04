import { createContext, useContext, useEffect, useState, useCallback } from 'react'

const STORAGE_KEY = 'dsi-is.workbench.v1'
const WorkbenchContext = createContext(null)

function createDefaultSession() {
  return {
    id: `s_${Date.now()}`,
    title: 'สนทนาใหม่',
    messages: [],
    linkedCaseId: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const s = createDefaultSession()
      return { sessions: [s], currentId: s.id }
    }
    const parsed = JSON.parse(raw)
    if (!parsed.sessions || parsed.sessions.length === 0) {
      const s = createDefaultSession()
      return { sessions: [s], currentId: s.id }
    }
    return parsed
  } catch (e) {
    console.warn('failed to load workbench', e)
    const s = createDefaultSession()
    return { sessions: [s], currentId: s.id }
  }
}

export function WorkbenchProvider({ children }) {
  const [state, setState] = useState(() => loadInitial())

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) }
    catch (e) { console.warn('failed to persist workbench', e) }
  }, [state])

  const currentSession = state.sessions.find(s => s.id === state.currentId) || state.sessions[0]

  const newSession = useCallback(() => {
    const s = createDefaultSession()
    setState(prev => ({ sessions: [s, ...prev.sessions], currentId: s.id }))
    return s
  }, [])

  const selectSession = useCallback((id) => {
    setState(prev => ({ ...prev, currentId: id }))
  }, [])

  const updateSession = useCallback((id, patch) => {
    setState(prev => ({
      ...prev,
      sessions: prev.sessions.map(s => s.id === id ? { ...s, ...patch, updatedAt: new Date().toISOString() } : s),
    }))
  }, [])

  const deleteSession = useCallback((id) => {
    setState(prev => {
      const remaining = prev.sessions.filter(s => s.id !== id)
      if (remaining.length === 0) {
        const s = createDefaultSession()
        return { sessions: [s], currentId: s.id }
      }
      return {
        sessions: remaining,
        currentId: prev.currentId === id ? remaining[0].id : prev.currentId,
      }
    })
  }, [])

  const appendMessage = useCallback((sessionId, message) => {
    setState(prev => ({
      ...prev,
      sessions: prev.sessions.map(s => {
        if (s.id !== sessionId) return s
        const messages = [...s.messages, message]
        // Auto-name session from first user query
        let title = s.title
        if (s.title === 'สนทนาใหม่' && message.role === 'user') {
          title = message.content.length > 42 ? message.content.slice(0, 42) + '…' : message.content
        }
        return { ...s, title, messages, updatedAt: new Date().toISOString() }
      }),
    }))
  }, [])

  return (
    <WorkbenchContext.Provider value={{
      sessions: state.sessions,
      currentId: state.currentId,
      currentSession,
      newSession,
      selectSession,
      updateSession,
      deleteSession,
      appendMessage,
    }}>
      {children}
    </WorkbenchContext.Provider>
  )
}

export const useWorkbench = () => {
  const ctx = useContext(WorkbenchContext)
  if (!ctx) throw new Error('useWorkbench must be used inside WorkbenchProvider')
  return ctx
}
