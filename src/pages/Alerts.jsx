import { useState } from 'react'
import { Bell, ListTodo, UserPlus, ArrowRight, Clock, CheckCircle2, Inbox } from 'lucide-react'
import { OFFICERS, OFFICER_BY_ID } from '../data/officers'
import { UNIT_BY_ID } from '../data/units'
import { TODO_STATUS } from '../data/alerts'
import { CATEGORIES } from '../data/categories'
import { SeverityBadge, CategoryBadge } from '../components/common/Badges'
import ClassificationBadge from '../components/common/ClassificationBadge'
import { useOps } from '../context/OpsContext'

function timeTh(iso) {
  return new Date(iso).toLocaleString('th-TH', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function AlertCard({ a, onAssign }) {
  const [open, setOpen] = useState(false)
  const [officer, setOfficer] = useState(a.suggestUnit
    ? (OFFICERS.find(o => o.unitId === a.suggestUnit)?.id || OFFICERS[0].id)
    : OFFICERS[0].id)
  const cat = CATEGORIES[a.category]
  return (
    <div className="card p-3.5">
      <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
        <SeverityBadge level={a.severity} size="xs" />
        <ClassificationBadge id={a.classification} size="xs" />
        {cat && <CategoryBadge id={a.category} size="xs" />}
        <span className="text-[10px] text-gray-500 font-mono ml-auto">{timeTh(a.time)}</span>
      </div>
      <div className="text-[13px] font-medium text-white leading-snug mb-1">{a.title}</div>
      <div className="text-[11px] text-gray-400 leading-relaxed mb-2">{a.detail}</div>
      <div className="flex items-center justify-between">
        <div className="text-[10px] text-gray-500">ที่มา: {a.source}</div>
        <button onClick={() => setOpen(v => !v)}
          className="btn btn-primary text-[11px] flex items-center gap-1.5 py-1">
          <UserPlus className="w-3 h-3" /> สร้าง Todo · มอบหมาย
        </button>
      </div>
      {open && (
        <div className="mt-2.5 pt-2.5 border-t border-bg-600/40 flex items-center gap-2">
          <select value={officer} onChange={e => setOfficer(e.target.value)}
            className="flex-1 bg-bg-900 border border-bg-600/60 rounded text-[11px] text-gray-200 px-2 py-1.5 focus:border-dsi-cyan/50 focus:outline-none">
            {OFFICERS.map(o => (
              <option key={o.id} value={o.id}>{o.name} · {UNIT_BY_ID[o.unitId]?.code || o.unitId}</option>
            ))}
          </select>
          <button onClick={() => { onAssign(a, officer); setOpen(false) }}
            className="btn btn-primary text-[11px] flex items-center gap-1 shrink-0">
            <ArrowRight className="w-3 h-3" /> ส่งงาน
          </button>
        </div>
      )}
    </div>
  )
}

function TodoRow({ t, onAdvance }) {
  const o = OFFICER_BY_ID[t.assignee]
  const s = TODO_STATUS[t.status]
  const cat = CATEGORIES[t.category]
  const overdue = t.due && t.status !== 'DONE' && new Date(t.due) < new Date()
  return (
    <div className={`card p-3 ${t.status === 'DONE' ? 'opacity-70' : ''}`}>
      <div className="flex items-start gap-2.5">
        <div className="w-8 h-8 rounded-full bg-bg-700 border border-bg-600 flex items-center justify-center text-[11px] font-bold text-gray-300 shrink-0">
          {o?.initials || '—'}
        </div>
        <div className="min-w-0 flex-1">
          <div className={`text-[12.5px] leading-snug ${t.status === 'DONE' ? 'text-gray-400 line-through' : 'text-white'}`}>{t.title}</div>
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            <span className="text-[10px] text-gray-500">{o?.name}</span>
            {cat && <CategoryBadge id={t.category} size="xs" />}
            <ClassificationBadge id={t.classification} size="xs" />
            {t.due && (
              <span className={`text-[10px] flex items-center gap-0.5 ${overdue ? 'text-dsi-red' : 'text-gray-500'}`}>
                <Clock className="w-2.5 h-2.5" />{new Date(t.due).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}{overdue ? ' · เลยกำหนด' : ''}
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <span className={`label-chip text-[10px] px-1.5 py-0.5 border ${s.bg} ${s.text} ${s.border}`}>{s.label}</span>
          {t.status !== 'DONE' && (
            <button onClick={() => onAdvance(t.id)}
              className="btn btn-ghost text-[10px] border border-bg-600/60 py-0.5 px-1.5 flex items-center gap-1">
              {t.status === 'OPEN' ? 'เริ่มทำ' : 'เสร็จ'}<ArrowRight className="w-2.5 h-2.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Alerts() {
  const { alerts, todos, createTodo, advanceTodo, stats } = useOps()
  const sortedTodos = [...todos].sort((a, b) => {
    const order = { OPEN: 0, DOING: 1, DONE: 2 }
    return order[a.status] - order[b.status]
  })

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <Bell className="w-5 h-5 text-dsi-gold" />
        <div className="text-base font-semibold text-white">แจ้งเตือน & งานที่ต้องทำ</div>
        <span className="text-[11px] text-gray-500">งานเข้า → สร้าง Todo → มอบหมายเจ้าหน้าที่ → ติดตามจนเสร็จ</span>
        <div className="ml-auto flex items-center gap-2">
          <Stat icon={Inbox} label="งานเข้า" value={stats.alerts} color="text-dsi-gold" />
          <Stat icon={ListTodo} label="Todo ค้าง" value={stats.todoOpen} color="text-dsi-amber" />
          <Stat icon={CheckCircle2} label="เสร็จ" value={stats.todos - stats.todoOpen} color="text-dsi-green" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* งานเข้า */}
        <div>
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-white mb-2">
            <Bell className="w-4 h-4 text-dsi-gold" /> งานเข้า / แจ้งเตือน ({alerts.length})
            <span className="live-dot ml-0.5" />
          </div>
          <div className="space-y-2.5">
            {alerts.map(a => <AlertCard key={a.id} a={a} onAssign={(al, off) => createTodo(al, off, al.id === 'AL-2026-0090' ? '2026-06-04T12:00:00' : null)} />)}
            {alerts.length === 0 && <div className="card p-8 text-center text-[12px] text-gray-500">จัดการงานเข้าครบแล้ว ✓</div>}
          </div>
        </div>

        {/* Todo */}
        <div>
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-white mb-2">
            <ListTodo className="w-4 h-4 text-dsi-cyan" /> งานที่ต้องทำ ({todos.length})
          </div>
          <div className="space-y-2">
            {sortedTodos.map(t => <TodoRow key={t.id} t={t} onAdvance={advanceTodo} />)}
          </div>
        </div>
      </div>
    </div>
  )
}

function Stat({ icon: Icon, label, value, color = 'text-dsi-cyan' }) {
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-bg-900/50 border border-bg-600/40">
      <Icon className={`w-3.5 h-3.5 ${color}`} />
      <span className={`font-mono font-bold ${color}`}>{value}</span>
      <span className="text-[11px] text-gray-400">{label}</span>
    </div>
  )
}
