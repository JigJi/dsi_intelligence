import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Radio, Send, ShieldAlert, Activity, Users, Inbox, ChevronRight, X,
  MapPin, Clock, Zap, CheckCircle2, Lock,
} from 'lucide-react'
import ThaiMap from '../components/common/ThaiMap'
import DispatchModal from '../components/ops/DispatchModal'
import { UNITS, UNIT_BY_ID, UNIT_STATUS, UNIT_TYPE, ACTIVE_INCIDENTS, READINESS } from '../data/units'
import { DISPATCH_STATUS, DISPATCH_FLOW, PRECEDENCE } from '../data/dissemination'
import { CATEGORIES } from '../data/categories'
import { CLASSIFICATION, CLEARANCE_PROFILES, canAccess } from '../data/classification'
import { SeverityBadge, CategoryBadge } from '../components/common/Badges'
import ClassificationBadge from '../components/common/ClassificationBadge'
import { useOps } from '../context/OpsContext'

function LiveClock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <span className="font-mono text-dsi-cyan">
      {now.toLocaleTimeString('th-TH', { hour12: false })}
    </span>
  )
}

function StatChip({ icon: Icon, value, label, color = 'text-dsi-cyan' }) {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-bg-900/60 border border-bg-600/50">
      <Icon className={`w-3.5 h-3.5 ${color}`} />
      <span className={`font-mono font-bold text-base ${color}`}>{value}</span>
      <span className="text-[11px] text-gray-400">{label}</span>
    </div>
  )
}

// แถบสถานะการส่งของแต่ละหน่วย (SENT→ACK→ACTING→REPORTED)
function TargetChip({ unitId, status, onClick }) {
  const u = UNIT_BY_ID[unitId]
  const s = DISPATCH_STATUS[status]
  if (!u) return null
  return (
    <button onClick={onClick}
      className={`group inline-flex items-center gap-1.5 px-2 py-1 rounded border text-[11px] ${s.bg} ${s.border} ${s.text} hover:brightness-125 transition`}
      title="คลิกเพื่อเลื่อนสถานะ (จำลอง)">
      <span className="font-mono">{u.code.replace('DSI-', '')}</span>
      <span className="opacity-60">·</span>
      <span>{s.label}</span>
    </button>
  )
}

function TaskingCard({ t, onAdvance }) {
  const cat = CATEGORIES[t.category]
  const prec = PRECEDENCE[t.precedence]
  const reported = t.targets.filter(x => x.status === 'REPORTED').length
  return (
    <div className="card p-3 bg-bg-900/40">
      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
        <span className="label-chip text-[10px] px-1.5 py-0.5 border" style={{ color: prec.color, borderColor: prec.color }}>
          <Zap className="w-2.5 h-2.5" />{prec.label}
        </span>
        {t.classification && <ClassificationBadge id={t.classification} size="xs" />}
        {cat && <CategoryBadge id={t.category} size="xs" />}
        <span className="text-[10px] text-gray-500 font-mono ml-auto">{t.id}</span>
      </div>
      <div className="text-[13px] text-white leading-snug mb-1">{t.title}</div>
      {t.note && <div className="text-[11px] text-gray-500 mb-2 leading-relaxed">{t.note}</div>}
      <div className="flex items-center justify-between mb-1.5">
        <div className="text-[10px] text-gray-500">
          ส่ง {t.targets.length} หน่วย · รายงานกลับ <span className="text-dsi-green font-mono">{reported}/{t.targets.length}</span>
        </div>
        <div className="text-[10px] text-gray-600">โดย {t.issuedBy}</div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {t.targets.map(tg => (
          <TargetChip key={tg.unitId} unitId={tg.unitId} status={tg.status}
            onClick={() => onAdvance(t.id, tg.unitId)} />
        ))}
      </div>
    </div>
  )
}

// แผงรายละเอียดหน่วยที่คลิกบนแผนที่
function UnitPopover({ unit, taskings, onClose, onDispatch }) {
  const st = UNIT_STATUS[unit.status]
  const active = taskings.filter(t => t.targets.some(tg => tg.unitId === unit.id))
  return (
    <div className="absolute top-3 left-3 z-[500] w-72 card bg-bg-800/95 backdrop-blur p-3 shadow-glow">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm" style={{ color: st.color }}>{UNIT_TYPE[unit.type].icon}</span>
          <div className="min-w-0">
            <div className="text-[13px] font-semibold text-white leading-tight">{unit.name}</div>
            <div className="text-[10px] text-gray-500 font-mono">{unit.code}</div>
          </div>
        </div>
        <button onClick={onClose} className="text-gray-500 hover:text-white shrink-0"><X className="w-4 h-4" /></button>
      </div>
      <div className="grid grid-cols-2 gap-2 mt-2.5 text-[11px]">
        <div className="bg-bg-900/60 rounded p-2">
          <div className="text-gray-500 text-[10px]">สถานะ</div>
          <div style={{ color: st.color }} className="font-medium">{st.label}</div>
        </div>
        <div className="bg-bg-900/60 rounded p-2">
          <div className="text-gray-500 text-[10px]">ภาระงาน</div>
          <div className="font-mono text-white">{unit.load}%</div>
        </div>
      </div>
      <div className="mt-2 text-[11px] text-gray-400">
        <div><span className="text-gray-500">ผู้บังคับหน่วย:</span> {unit.commander}</div>
        {unit.personnel != null && <div><span className="text-gray-500">กำลังพล:</span> {unit.personnel} นาย</div>}
        <div><span className="text-gray-500">ช่องทาง:</span> {unit.channel}</div>
        {unit.note && <div className="mt-1 text-[10px] text-gray-500 leading-relaxed">{unit.note}</div>}
      </div>
      {active.length > 0 && (
        <div className="mt-2 pt-2 border-t border-bg-600/40">
          <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">ภารกิจที่ได้รับ ({active.length})</div>
          {active.slice(0, 3).map(t => (
            <div key={t.id} className="text-[11px] text-gray-300 truncate">• {t.title}</div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function WarRoom() {
  const { queue, taskings, dispatch, advanceTarget, stats, clearance, setClearance } = useOps()
  const [activeUnit, setActiveUnit] = useState(null)
  const [dispatchIntel, setDispatchIntel] = useState(null)
  const lockedCount = queue.filter(i => !canAccess(clearance.level, i.classification)).length

  // map UNITS → node shape ของ ThaiMap
  const nodes = useMemo(() => UNITS.map(u => ({
    id: u.id, lat: u.lat, lng: u.lng, name: u.name, province: u.province,
    note: u.note, type: u.type,
    color: UNIT_STATUS[u.status].color,
    statusLabel: UNIT_STATUS[u.status].label,
  })), [])

  const selectedUnit = activeUnit ? UNIT_BY_ID[activeUnit] : null

  const statusCounts = useMemo(() => {
    const c = {}
    for (const u of UNITS) c[u.status] = (c[u.status] || 0) + 1
    return c
  }, [])

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 64px)' }}>
      {/* ── Command header ── */}
      <div className="px-6 pt-3 pb-2 shrink-0">
        <div className="card p-3 flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-dsi-red/15 border-2 border-dsi-red/50 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-dsi-red" />
            </div>
            <div>
              <div className="text-[10px] text-gray-500 uppercase tracking-widest">ระดับความพร้อม</div>
              <div className="text-sm font-bold text-dsi-red flex items-center gap-1.5">
                {READINESS.label}<span className="font-mono text-[11px] px-1.5 rounded bg-dsi-red/15 border border-dsi-red/40">{READINESS.level}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <StatChip icon={Zap} value={ACTIVE_INCIDENTS.length} label="ปฏิบัติการ active" color="text-dsi-amber" />
            <StatChip icon={Users} value={`${READINESS.unitsOnline}/${READINESS.unitsTotal}`} label="หน่วยออนไลน์" color="text-dsi-green" />
            <StatChip icon={Send} value={stats.taskings} label="คำสั่ง" />
            <StatChip icon={Inbox} value={stats.queue} label="ข่าวรอกระจาย" color="text-dsi-gold" />
            <StatChip icon={CheckCircle2} value={stats.reported} label="รายงานกลับ" color="text-dsi-green" />
          </div>

          <div className="ml-auto flex items-center gap-3">
            {/* clearance selector — สลับมุมมองชั้นความลับ */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-gray-500 uppercase tracking-widest">สิทธิ์เข้าถึง</span>
              <select
                value={clearance.id}
                onChange={e => setClearance(CLEARANCE_PROFILES.find(c => c.id === e.target.value))}
                className="bg-bg-900 border border-bg-600/60 rounded text-[11px] text-gray-200 px-2 py-1 focus:border-dsi-cyan/50 focus:outline-none">
                {CLEARANCE_PROFILES.map(c => (
                  <option key={c.id} value={c.id}>{c.label} · {c.clearanceLabel}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2 text-[12px] text-gray-400">
              <span className="live-dot" /> LIVE
              <Clock className="w-3.5 h-3.5 ml-1" /><LiveClock />
            </div>
          </div>
        </div>
      </div>

      {/* ── Main: map + ops columns ── */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-3 px-6 pb-4">
        {/* Map */}
        <div className="card overflow-hidden relative flex flex-col min-h-0">
          <div className="px-4 py-2.5 border-b border-bg-600/60 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-dsi-cyan" />
              <div>
                <div className="text-sm font-semibold text-white">แผนผังกำลัง · เครือข่ายหน่วย DSI</div>
                <div className="text-[11px] text-gray-400">คลิกหมุดเพื่อดูหน่วย · จุดกระพริบ = ปฏิบัติการ active</div>
              </div>
            </div>
            {/* status legend */}
            <div className="flex items-center gap-2.5 text-[10px]">
              {Object.entries(UNIT_STATUS).map(([k, s]) => (
                <div key={k} className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                  <span className="text-gray-400">{s.short}</span>
                  <span className="text-gray-600 font-mono">{statusCounts[k] || 0}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex-1 relative">
            <ThaiMap
              showHeat={false}
              showLegend={false}
              interactive={false}
              nodes={nodes}
              incidents={ACTIVE_INCIDENTS}
              activeNodeId={activeUnit}
              onNodeClick={setActiveUnit}
            />
            {selectedUnit && (
              <UnitPopover unit={selectedUnit} taskings={taskings}
                onClose={() => setActiveUnit(null)} onDispatch={() => {}} />
            )}
          </div>
        </div>

        {/* Ops columns */}
        <div className="flex flex-col gap-3 min-h-0">
          {/* Intel queue — ข่าวเข้า รอกระจาย */}
          <div className="card flex flex-col min-h-0" style={{ flex: '0 0 42%' }}>
            <div className="px-3 py-2 border-b border-bg-600/60 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-white">
                <Inbox className="w-4 h-4 text-dsi-gold" /> ข่าวเข้า · รอกระจาย
                <span className="live-dot ml-0.5" />
              </div>
              <span className="text-[10px] text-gray-500 font-mono">
                {queue.length} รายการ{lockedCount > 0 && <span className="text-dsi-red"> · 🔒{lockedCount} เกินสิทธิ์</span>}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
              {queue.map(intel => {
                const cat = CATEGORIES[intel.category]
                const allowed = canAccess(clearance.level, intel.classification)
                if (!allowed) {
                  const cl = CLASSIFICATION[intel.classification]
                  return (
                    <div key={intel.id} className="p-2.5 rounded-md border border-dsi-red/30 bg-dsi-red/5 flex items-center gap-2.5">
                      <Lock className="w-4 h-4 text-dsi-red shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="text-[12px] text-gray-300">ข่าวชั้น <span className="text-dsi-red font-semibold">{cl?.label}</span> — ปกปิด</div>
                        <div className="text-[10px] text-gray-500">ต้องสิทธิ์ระดับ “{cl?.label}” ขึ้นไปจึงเปิดได้ · {intel.id}</div>
                      </div>
                    </div>
                  )
                }
                return (
                  <div key={intel.id} className="p-2.5 rounded-md border border-bg-600/60 bg-bg-900/40 hover:border-dsi-gold/40 transition-colors">
                    <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                      <SeverityBadge level={intel.severity} size="xs" />
                      <ClassificationBadge id={intel.classification} size="xs" />
                      {cat && <CategoryBadge id={intel.category} size="xs" />}
                      <span className="text-[10px] text-gray-500 font-mono ml-auto">{intel.id}</span>
                    </div>
                    <div className="text-[12px] text-white leading-snug mb-1.5">{intel.title}</div>
                    <div className="flex items-center justify-between">
                      <div className="text-[10px] text-gray-500">แนะนำ {intel.recommendedUnits?.length || 0} หน่วย</div>
                      <button onClick={() => setDispatchIntel(intel)}
                        className="btn btn-primary text-[11px] flex items-center gap-1 py-1">
                        <Send className="w-3 h-3" /> กระจาย / สั่งการ
                      </button>
                    </div>
                  </div>
                )
              })}
              {queue.length === 0 && (
                <div className="text-center text-[11px] text-gray-500 py-6">กระจายครบทุกข่าวแล้ว ✓</div>
              )}
            </div>
          </div>

          {/* Active taskings — คำสั่งกำลังดำเนินการ */}
          <div className="card flex flex-col min-h-0 flex-1">
            <div className="px-3 py-2 border-b border-bg-600/60 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-white">
                <Radio className="w-4 h-4 text-dsi-cyan" /> คำสั่งที่กำลังดำเนินการ
              </div>
              <Link to="/dissemination" className="text-[10px] text-dsi-cyan hover:underline flex items-center gap-0.5">
                ดูทั้งหมด <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
              {taskings.map(t => <TaskingCard key={t.id} t={t} onAdvance={advanceTarget} />)}
            </div>
          </div>
        </div>
      </div>

      <DispatchModal
        open={!!dispatchIntel}
        intel={dispatchIntel}
        onClose={() => setDispatchIntel(null)}
        onConfirm={(unitIds, opts) => dispatch(dispatchIntel, unitIds, opts)}
      />
    </div>
  )
}
