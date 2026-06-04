import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { CASES as SEED_CASES } from '../data/cases'

const STORAGE_KEY = 'dsi-is.cases.v1'
const CasesContext = createContext(null)

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return SEED_CASES
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) return parsed
  } catch (e) {
    console.warn('failed to load cases from storage', e)
  }
  return SEED_CASES
}

function nextCaseId(cases) {
  const year = 2569
  const existingNumbers = cases
    .map(c => {
      const m = c.id.match(/DSI-\d+-(\d+)/)
      return m ? parseInt(m[1], 10) : 0
    })
  const max = existingNumbers.length ? Math.max(...existingNumbers) : 400
  return `DSI-${year}-${String(max + 1).padStart(4, '0')}`
}

export function CasesProvider({ children }) {
  const [cases, setCases] = useState(() => loadInitial())

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cases))
    } catch (e) {
      console.warn('failed to persist cases', e)
    }
  }, [cases])

  const addCase = useCallback((data) => {
    const today = new Date().toISOString().slice(0, 10)
    const newCase = {
      id: nextCaseId(cases),
      title: data.title,
      category: data.category,
      status: 'INTAKE',
      severity: data.severity,
      location: data.province,
      province: data.province,
      openedAt: today,
      leadOfficer: data.leadOfficer || 'ยังไม่กำหนด',
      damageValue: data.damageValue ? Number(data.damageValue) : 0,
      victims: data.victims ? Number(data.victims) : 0,
      suspects: 0,
      aiSummary: data.description || '(รอ AI สรุปอัตโนมัติจากรายละเอียดที่กรอก)',
      tags: data.tags ? data.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      relatedEntities: [],
      timeline: [
        { date: today, type: 'intake', label: 'รับเรื่อง · สร้างคดี', by: data.leadOfficer || 'ระบบ' },
      ],
      _userCreated: true,
    }
    setCases(prev => [newCase, ...prev])
    return newCase
  }, [cases])

  const updateCase = useCallback((id, patch) => {
    setCases(prev => prev.map(c => c.id === id ? { ...c, ...patch } : c))
  }, [])

  const deleteCase = useCallback((id) => {
    setCases(prev => prev.filter(c => c.id !== id))
  }, [])

  const updateStatus = useCallback((id, status, note) => {
    const today = new Date().toISOString().slice(0, 10)
    setCases(prev => prev.map(c => {
      if (c.id !== id) return c
      const event = {
        date: today,
        type: statusToEventType(status),
        label: note || `เปลี่ยนสถานะ → ${statusLabel(status)}`,
        by: 'ผู้ใช้ระบบ',
      }
      return { ...c, status, timeline: [...(c.timeline || []), event] }
    }))
  }, [])

  const addTimelineEvent = useCallback((id, event) => {
    setCases(prev => prev.map(c => {
      if (c.id !== id) return c
      return { ...c, timeline: [...(c.timeline || []), event] }
    }))
  }, [])

  const resetToSeed = useCallback(() => {
    setCases(SEED_CASES)
  }, [])

  return (
    <CasesContext.Provider value={{
      cases,
      addCase,
      updateCase,
      deleteCase,
      updateStatus,
      addTimelineEvent,
      resetToSeed,
    }}>
      {children}
    </CasesContext.Provider>
  )
}

export const useCases = () => {
  const ctx = useContext(CasesContext)
  if (!ctx) throw new Error('useCases must be used inside CasesProvider')
  return ctx
}

function statusToEventType(s) {
  return ({
    INTAKE: 'intake', INVESTIGATE: 'analysis', SURVEIL: 'surveil',
    WARRANT: 'warrant', PROSECUTE: 'prosecute', CLOSED: 'closed',
  })[s] || 'analysis'
}

function statusLabel(s) {
  return ({
    INTAKE: 'รับเรื่อง', INVESTIGATE: 'สืบสวน', SURVEIL: 'เฝ้าติดตาม',
    WARRANT: 'ยื่นหมาย', PROSECUTE: 'ส่งฟ้อง', CLOSED: 'ปิดคดี',
  })[s] || s
}
