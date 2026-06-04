import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react'
import { OSINT_SIGNALS, SIGNAL_STATUS, computeDefaultStatus } from '../data/osint'

const STORAGE_KEY = 'dsi-is.osint.v1'
const OsintContext = createContext(null)

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { overrides: {}, watches: {}, lastVisited: {} }
    const parsed = JSON.parse(raw)
    return {
      overrides: parsed.overrides || {},
      watches: parsed.watches || {},
      lastVisited: parsed.lastVisited || {},
    }
  } catch (e) {
    console.warn('failed to load osint state', e)
    return { overrides: {}, watches: {}, lastVisited: {} }
  }
}

export function OsintProvider({ children }) {
  const [state, setState] = useState(() => loadInitial())

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) }
    catch (e) { console.warn('failed to persist osint', e) }
  }, [state])

  // Merge seed signals with user overrides → compute effective status + linkedCases
  const signals = useMemo(() => {
    return OSINT_SIGNALS.map(s => {
      const ov = state.overrides[s.id] || {}
      const linkedCases = ov.linkedCases ?? s.linkedCases
      const baseStatus = computeDefaultStatus({ ...s, linkedCases })
      const overrideStatus = ov.status && SIGNAL_STATUS[ov.status] ? ov.status : null
      const status = overrideStatus || baseStatus
      return { ...s, linkedCases, status }
    })
  }, [state.overrides])

  const setStatus = useCallback((signalId, status) => {
    setState(s => ({
      ...s,
      overrides: { ...s.overrides, [signalId]: { ...(s.overrides[signalId] || {}), status } },
    }))
  }, [])

  const linkSignalToCase = useCallback((signalId, caseId) => {
    setState(s => {
      const current = s.overrides[signalId] || {}
      const seed = OSINT_SIGNALS.find(x => x.id === signalId)
      const existing = current.linkedCases ?? seed?.linkedCases ?? []
      if (existing.includes(caseId)) return s
      const linkedCases = [...existing, caseId]
      return {
        ...s,
        overrides: {
          ...s.overrides,
          [signalId]: { ...current, linkedCases, status: 'LINKED' },
        },
      }
    })
  }, [])

  const unlinkSignalFromCase = useCallback((signalId, caseId) => {
    setState(s => {
      const current = s.overrides[signalId] || {}
      const seed = OSINT_SIGNALS.find(x => x.id === signalId)
      const existing = current.linkedCases ?? seed?.linkedCases ?? []
      const linkedCases = existing.filter(id => id !== caseId)
      const seedClone = seed ? { ...seed, linkedCases } : { linkedCases, severity: 'LOW' }
      return {
        ...s,
        overrides: {
          ...s.overrides,
          [signalId]: {
            ...current,
            linkedCases,
            status: linkedCases.length > 0 ? 'LINKED' : computeDefaultStatus(seedClone),
          },
        },
      }
    })
  }, [])

  const setWatches = useCallback((caseId, keywords) => {
    setState(s => ({ ...s, watches: { ...s.watches, [caseId]: keywords } }))
  }, [])

  const markVisited = useCallback((caseId) => {
    setState(s => ({ ...s, lastVisited: { ...s.lastVisited, [caseId]: new Date().toISOString() } }))
  }, [])

  const getWatchesForCase = useCallback((caseId) => state.watches[caseId] || [], [state.watches])
  const getLastVisited = useCallback((caseId) => state.lastVisited[caseId] || null, [state.lastVisited])

  const resetOverrides = useCallback(() => {
    setState({ overrides: {}, watches: {}, lastVisited: {} })
  }, [])

  return (
    <OsintContext.Provider value={{
      signals,
      setStatus,
      linkSignalToCase,
      unlinkSignalFromCase,
      setWatches,
      markVisited,
      getWatchesForCase,
      getLastVisited,
      resetOverrides,
    }}>
      {children}
    </OsintContext.Provider>
  )
}

export const useOsint = () => {
  const ctx = useContext(OsintContext)
  if (!ctx) throw new Error('useOsint must be used inside OsintProvider')
  return ctx
}
