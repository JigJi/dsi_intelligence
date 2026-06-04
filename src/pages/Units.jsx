import { useState, useMemo } from 'react'
import { Network, Search, Users, Activity } from 'lucide-react'
import ThaiMap from '../components/common/ThaiMap'
import { UNITS, UNIT_STATUS, UNIT_TYPE, ACTIVE_INCIDENTS } from '../data/units'
import { CATEGORIES } from '../data/categories'
import { useOps } from '../context/OpsContext'

const TYPE_ORDER = ['HQ', 'DIVISION', 'REGION', 'STATION', 'EXTERNAL']

function LoadBar({ load }) {
  const color = load >= 85 ? '#e23c3c' : load >= 60 ? '#f59e0b' : '#22d3ee'
  return (
    <div className="flex items-center gap-1.5">
      <div className="h-1.5 w-16 bg-bg-900 rounded-full overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${load}%`, background: color }} />
      </div>
      <span className="text-[10px] font-mono text-gray-400">{load}%</span>
    </div>
  )
}

function UnitCard({ u, taskCount, onClick, active }) {
  const st = UNIT_STATUS[u.status]
  return (
    <button onClick={onClick}
      className={`card p-3 text-left transition-colors w-full ${active ? 'border-dsi-cyan/60 shadow-glow' : 'hover:border-dsi-cyan/40'}`}>
      <div className="flex items-start gap-2">
        <span className="text-sm mt-0.5 shrink-0" style={{ color: st.color }}>{UNIT_TYPE[u.type].icon}</span>
        <div className="min-w-0 flex-1">
          <div className="text-[12.5px] font-medium text-white leading-snug">{u.name}</div>
          <div className="text-[10px] text-gray-500 font-mono mt-0.5">{u.code} · {u.province}</div>
        </div>
        <span className={`label-chip text-[10px] px-1.5 py-0.5 border shrink-0 ${st.bg} ${st.text} ${st.border}`}>{st.short}</span>
      </div>
      <div className="flex items-center justify-between mt-2.5">
        <div className="flex items-center gap-1">
          {u.categories?.slice(0, 4).map(c => (
            <span key={c} className="w-2 h-2 rounded-full" style={{ background: CATEGORIES[c]?.color }} title={CATEGORIES[c]?.label} />
          ))}
        </div>
        {u.type === 'EXTERNAL'
          ? <span className="text-[10px] text-gray-500">{u.channel}</span>
          : <LoadBar load={u.load} />}
      </div>
      <div className="flex items-center justify-between mt-1.5 text-[10px] text-gray-500">
        <span className="truncate">{u.commander}</span>
        {taskCount > 0 && <span className="text-dsi-cyan shrink-0 ml-2">{taskCount} ภารกิจ</span>}
      </div>
    </button>
  )
}

export default function Units() {
  const { taskings } = useOps()
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [q, setQ] = useState('')
  const [activeUnit, setActiveUnit] = useState(null)

  const taskCountByUnit = useMemo(() => {
    const m = {}
    for (const t of taskings) for (const tg of t.targets) m[tg.unitId] = (m[tg.unitId] || 0) + 1
    return m
  }, [taskings])

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return UNITS.filter(u => {
      if (typeFilter !== 'ALL' && u.type !== typeFilter) return false
      if (statusFilter !== 'ALL' && u.status !== statusFilter) return false
      if (term && !(u.name + u.code + u.province).toLowerCase().includes(term)) return false
      return true
    })
  }, [typeFilter, statusFilter, q])

  const grouped = useMemo(() => {
    const g = {}
    for (const u of filtered) (g[u.type] ||= []).push(u)
    return g
  }, [filtered])

  const nodes = useMemo(() => UNITS.map(u => ({
    id: u.id, lat: u.lat, lng: u.lng, name: u.name, province: u.province, note: u.note, type: u.type,
    color: UNIT_STATUS[u.status].color, statusLabel: UNIT_STATUS[u.status].label,
  })), [])

  const statusCounts = useMemo(() => {
    const c = {}
    for (const u of UNITS) c[u.status] = (c[u.status] || 0) + 1
    return c
  }, [])

  return (
    <div className="p-6 space-y-4">
      {/* header */}
      <div className="flex items-center gap-2 flex-wrap">
        <Network className="w-5 h-5 text-dsi-cyan" />
        <div className="text-base font-semibold text-white">หน่วยปฏิบัติการ & เครือข่ายข่าว</div>
        <span className="text-[11px] text-gray-500">{UNITS.length} หน่วย · อิงโครงสร้างกรมสอบสวนคดีพิเศษ</span>
        <div className="ml-auto flex items-center gap-2.5 text-[11px]">
          {Object.entries(UNIT_STATUS).map(([k, s]) => (
            <div key={k} className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
              <span className="text-gray-400">{s.short}</span>
              <span className="text-gray-600 font-mono">{statusCounts[k] || 0}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4">
        {/* left: filters + grouped units */}
        <div className="space-y-3">
          {/* filters */}
          <div className="card p-3 flex flex-wrap items-center gap-2">
            <button onClick={() => setTypeFilter('ALL')} className={`btn text-[11px] ${typeFilter === 'ALL' ? 'btn-primary' : 'btn-ghost border border-bg-600/60'}`}>ทุกประเภท</button>
            {TYPE_ORDER.map(t => (
              <button key={t} onClick={() => setTypeFilter(t)}
                className={`btn text-[11px] ${typeFilter === t ? 'btn-primary' : 'btn-ghost border border-bg-600/60'}`}>
                {UNIT_TYPE[t].icon} {UNIT_TYPE[t].label}
              </button>
            ))}
            <div className="relative ml-auto">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="ค้นหาหน่วย / จังหวัด"
                className="pl-8 pr-3 py-1.5 text-[12px] bg-bg-900 border border-bg-600/60 rounded-md text-gray-200 focus:border-dsi-cyan/50 focus:outline-none w-52" />
            </div>
          </div>

          {/* status filter row */}
          <div className="flex items-center gap-1.5 px-1">
            <span className="text-[11px] text-gray-500 mr-1">สถานะ:</span>
            <button onClick={() => setStatusFilter('ALL')} className={`label-chip text-[11px] px-2 py-1 border ${statusFilter === 'ALL' ? 'bg-dsi-cyan/15 text-dsi-cyan border-dsi-cyan/40' : 'border-bg-600/60 text-gray-400'}`}>ทั้งหมด</button>
            {Object.entries(UNIT_STATUS).map(([k, s]) => (
              <button key={k} onClick={() => setStatusFilter(statusFilter === k ? 'ALL' : k)}
                className={`label-chip text-[11px] px-2 py-1 border ${statusFilter === k ? `${s.bg} ${s.text}` : 'border-bg-600/60 text-gray-400'}`}
                style={statusFilter === k ? { borderColor: s.color } : {}}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.color }} />{s.label}
              </button>
            ))}
          </div>

          {/* grouped */}
          {TYPE_ORDER.filter(t => grouped[t]?.length).map(t => (
            <div key={t}>
              <div className="text-[11px] text-gray-500 uppercase tracking-widest mb-1.5 px-1 flex items-center gap-1.5">
                <span style={{ color: '#94a3b8' }}>{UNIT_TYPE[t].icon}</span>
                {UNIT_TYPE[t].label} <span className="text-gray-600">({grouped[t].length})</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {grouped[t].map(u => (
                  <UnitCard key={u.id} u={u} taskCount={taskCountByUnit[u.id] || 0}
                    active={activeUnit === u.id} onClick={() => setActiveUnit(activeUnit === u.id ? null : u.id)} />
                ))}
              </div>
            </div>
          ))}
          {filtered.length === 0 && <div className="card p-8 text-center text-[12px] text-gray-500">ไม่พบหน่วยที่ตรงเงื่อนไข</div>}
        </div>

        {/* right: map */}
        <div className="card overflow-hidden flex flex-col" style={{ height: 'calc(100vh - 180px)', position: 'sticky', top: 16 }}>
          <div className="px-3 py-2 border-b border-bg-600/60 flex items-center gap-1.5 shrink-0">
            <Activity className="w-4 h-4 text-dsi-cyan" />
            <div className="text-[12px] font-semibold text-white">แผนผังที่ตั้งหน่วย</div>
          </div>
          <div className="flex-1 relative">
            <ThaiMap showHeat={false} showLegend={false} interactive={false}
              nodes={nodes} incidents={ACTIVE_INCIDENTS}
              activeNodeId={activeUnit} onNodeClick={setActiveUnit} />
          </div>
        </div>
      </div>
    </div>
  )
}
