import { createContext, useContext, useState, useMemo, useCallback } from 'react'
import { INTEL_QUEUE, SEED_TASKINGS, DISPATCH_FLOW } from '../data/dissemination'
import { ALERTS, SEED_TODOS, TODO_FLOW } from '../data/alerts'
import { CLEARANCE_PROFILES } from '../data/classification'

const OpsContext = createContext(null)

let _seq = 600
let _todoSeq = 510

export function OpsProvider({ children }) {
  const [queue, setQueue] = useState(INTEL_QUEUE)
  const [taskings, setTaskings] = useState(SEED_TASKINGS)
  const [alerts, setAlerts] = useState(ALERTS)
  const [todos, setTodos] = useState(SEED_TODOS)
  // clearance ของผู้ใช้ (สำหรับ demo สลับมุมมองชั้นความลับ) — เริ่มที่ นักวิเคราะห์ (level 3)
  const [clearance, setClearance] = useState(CLEARANCE_PROFILES.find(c => c.id === 'ANALYST'))

  // กระจายข่าว/สั่งการ: intel → หน่วยปลายทาง
  const dispatch = useCallback((intel, unitIds, opts = {}) => {
    const now = new Date().toISOString()
    const id = `TSK-2026-0${++_seq}`
    const tasking = {
      id,
      intelId: intel.id,
      kind: opts.kind || 'TASKING',
      precedence: opts.precedence || 'PRIORITY',
      title: intel.title,
      category: intel.category,
      severity: intel.severity,
      classification: intel.classification,
      issuedBy: 'War Room',
      issuedAt: now,
      note: opts.note || '',
      targets: unitIds.map(unitId => ({ unitId, status: 'SENT', updatedAt: now })),
    }
    setTaskings(prev => [tasking, ...prev])
    setQueue(prev => prev.filter(i => i.id !== intel.id))
    return tasking
  }, [])

  // เลื่อนสถานะหน่วยปลายทาง (SENT→ACK→ACTING→REPORTED)
  const advanceTarget = useCallback((taskId, unitId) => {
    const now = new Date().toISOString()
    setTaskings(prev => prev.map(t => {
      if (t.id !== taskId) return t
      return {
        ...t,
        targets: t.targets.map(tg => {
          if (tg.unitId !== unitId) return tg
          const i = DISPATCH_FLOW.indexOf(tg.status)
          const next = DISPATCH_FLOW[Math.min(i + 1, DISPATCH_FLOW.length - 1)]
          return { ...tg, status: next, updatedAt: now }
        }),
      }
    }))
  }, [])

  // Alert → Todo: แปลงงานเข้าเป็น Todo มอบหมาย จนท.
  const createTodo = useCallback((alert, officerId, due) => {
    const todo = {
      id: `TD-${++_todoSeq}`,
      title: alert.title,
      fromAlert: alert.id,
      category: alert.category,
      severity: alert.severity,
      classification: alert.classification,
      assignee: officerId,
      status: 'OPEN',
      due: due || null,
      createdAt: new Date().toISOString(),
    }
    setTodos(prev => [todo, ...prev])
    setAlerts(prev => prev.filter(a => a.id !== alert.id))
    return todo
  }, [])

  const advanceTodo = useCallback((id) => {
    setTodos(prev => prev.map(t => {
      if (t.id !== id) return t
      const i = TODO_FLOW.indexOf(t.status)
      return { ...t, status: TODO_FLOW[Math.min(i + 1, TODO_FLOW.length - 1)] }
    }))
  }, [])

  const stats = useMemo(() => {
    let sent = 0, ack = 0, acting = 0, reported = 0
    for (const t of taskings) {
      for (const tg of t.targets) {
        if (tg.status === 'SENT') sent++
        else if (tg.status === 'ACK') ack++
        else if (tg.status === 'ACTING') acting++
        else if (tg.status === 'REPORTED') reported++
      }
    }
    const totalTargets = sent + ack + acting + reported
    const todoOpen = todos.filter(t => t.status !== 'DONE').length
    return {
      sent, ack, acting, reported, totalTargets, pendingAck: sent,
      taskings: taskings.length, queue: queue.length,
      alerts: alerts.length, todoOpen, todos: todos.length,
    }
  }, [taskings, queue, alerts, todos])

  const value = {
    queue, taskings, alerts, todos, clearance,
    dispatch, advanceTarget, createTodo, advanceTodo, setClearance, stats,
  }
  return <OpsContext.Provider value={value}>{children}</OpsContext.Provider>
}

export const useOps = () => {
  const ctx = useContext(OpsContext)
  if (!ctx) throw new Error('useOps must be used inside OpsProvider')
  return ctx
}
