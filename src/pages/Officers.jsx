import { useState, useMemo } from 'react'
import { Users, TrendingUp, TrendingDown, Award, Briefcase, CheckCircle2, Clock, AlertTriangle } from 'lucide-react'
import { OFFICERS, perfScore } from '../data/officers'
import { UNIT_BY_ID } from '../data/units'

function scoreColor(s) {
  return s >= 80 ? '#10b981' : s >= 65 ? '#22d3ee' : s >= 50 ? '#f59e0b' : '#e23c3c'
}

function MiniMetric({ icon: Icon, label, value, color = 'text-gray-200' }) {
  return (
    <div className="flex items-center gap-1.5">
      <Icon className="w-3 h-3 text-gray-500" />
      <span className={`font-mono font-semibold ${color}`}>{value}</span>
      <span className="text-[10px] text-gray-500">{label}</span>
    </div>
  )
}

function OfficerCard({ o, rank }) {
  const unit = UNIT_BY_ID[o.unitId]
  const score = perfScore(o.kpi)
  const sc = scoreColor(score)
  const closeRate = o.kpi.assigned ? Math.round((o.kpi.closed / o.kpi.assigned) * 100) : 0
  return (
    <div className={`card p-3.5 ${o.isMe ? 'border-dsi-cyan/50' : ''}`}>
      <div className="flex items-center gap-3">
        <div className="relative shrink-0">
          <div className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold border-2"
            style={{ color: sc, borderColor: sc, background: `${sc}15` }}>
            {o.initials}
          </div>
          {rank <= 3 && (
            <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-dsi-gold text-bg-900 text-[9px] font-bold flex items-center justify-center">{rank}</div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <div className="text-[13px] font-semibold text-white truncate">{o.name}</div>
            {o.isMe && <span className="text-[9px] text-dsi-cyan border border-dsi-cyan/40 rounded px-1">ฉัน</span>}
          </div>
          <div className="text-[10px] text-gray-500 truncate">{o.position} · {unit?.code || o.unitId}</div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-[9px] text-gray-500 uppercase tracking-widest">คะแนน</div>
          <div className="text-xl font-bold font-mono" style={{ color: sc }}>{score}</div>
        </div>
      </div>

      {/* score bar */}
      <div className="h-1.5 bg-bg-900 rounded-full overflow-hidden mt-2.5">
        <div className="h-full rounded-full" style={{ width: `${score}%`, background: sc }} />
      </div>

      {/* metrics */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 mt-3">
        <MiniMetric icon={Briefcase} label="รับผิดชอบ" value={o.kpi.assigned} />
        <MiniMetric icon={CheckCircle2} label={`ปิด (${closeRate}%)`} value={o.kpi.closed} color="text-dsi-green" />
        <MiniMetric icon={Clock} label="ค้าง" value={o.kpi.pending} color="text-dsi-amber" />
        <MiniMetric icon={AlertTriangle} label="เลยกำหนด" value={o.kpi.overdue} color={o.kpi.overdue > 2 ? 'text-dsi-red' : 'text-gray-300'} />
      </div>

      <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-bg-600/40">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-gray-500">SLA ตรงเวลา</span>
          <span className="text-[11px] font-mono font-semibold" style={{ color: o.kpi.slaOnTime >= 85 ? '#10b981' : o.kpi.slaOnTime >= 70 ? '#f59e0b' : '#e23c3c' }}>
            {o.kpi.slaOnTime}%
          </span>
        </div>
        <div className="flex items-center gap-1 text-[11px]" style={{ color: o.trend >= 0 ? '#10b981' : '#e23c3c' }}>
          {o.trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {o.trend >= 0 ? '+' : ''}{o.trend}
        </div>
      </div>
    </div>
  )
}

export default function Officers() {
  const [sortBy, setSortBy] = useState('score')

  const ranked = useMemo(() => {
    const withScore = OFFICERS.map(o => ({ ...o, _score: perfScore(o.kpi) }))
    const sorters = {
      score: (a, b) => b._score - a._score,
      closed: (a, b) => b.kpi.closed - a.kpi.closed,
      overdue: (a, b) => b.kpi.overdue - a.kpi.overdue,
      pending: (a, b) => b.kpi.pending - a.kpi.pending,
    }
    return withScore.sort(sorters[sortBy])
  }, [sortBy])

  const team = useMemo(() => {
    const t = { assigned: 0, closed: 0, pending: 0, overdue: 0, arrests: 0 }
    for (const o of OFFICERS) {
      t.assigned += o.kpi.assigned; t.closed += o.kpi.closed; t.pending += o.kpi.pending
      t.overdue += o.kpi.overdue; t.arrests += o.kpi.arrests
    }
    t.closeRate = t.assigned ? Math.round((t.closed / t.assigned) * 100) : 0
    t.avgScore = Math.round(OFFICERS.reduce((s, o) => s + perfScore(o.kpi), 0) / OFFICERS.length)
    return t
  }, [])

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <Users className="w-5 h-5 text-dsi-cyan" />
        <div className="text-base font-semibold text-white">KPI เจ้าหน้าที่รายบุคคล</div>
        <span className="text-[11px] text-gray-500">ติดตามผลงาน/พฤติกรรมรายคน · เชื่อมระบบ HR</span>
      </div>

      {/* team summary */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
        <SummaryStat label="เจ้าหน้าที่" value={OFFICERS.length} />
        <SummaryStat label="คดีรับผิดชอบ" value={team.assigned} />
        <SummaryStat label={`ปิดคดี (${team.closeRate}%)`} value={team.closed} color="text-dsi-green" />
        <SummaryStat label="ค้าง" value={team.pending} color="text-dsi-amber" />
        <SummaryStat label="เลยกำหนด" value={team.overdue} color="text-dsi-red" />
        <SummaryStat label="คะแนนเฉลี่ย" value={team.avgScore} color="text-dsi-cyan" />
      </div>

      {/* sort */}
      <div className="flex items-center gap-2 text-[11px]">
        <Award className="w-3.5 h-3.5 text-dsi-gold" />
        <span className="text-gray-500">จัดอันดับตาม:</span>
        {[['score', 'คะแนนรวม'], ['closed', 'ปิดคดี'], ['pending', 'งานค้าง'], ['overdue', 'เลยกำหนด']].map(([k, label]) => (
          <button key={k} onClick={() => setSortBy(k)}
            className={`btn text-[11px] ${sortBy === k ? 'btn-primary' : 'btn-ghost border border-bg-600/60'}`}>{label}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {ranked.map((o, i) => <OfficerCard key={o.id} o={o} rank={i + 1} />)}
      </div>

      <div className="text-[10px] text-gray-600 text-center pt-2">
        คะแนน = ปิดคดี 40% + SLA ตรงเวลา 35% + จัดการ alert 25% (หักงานเลยกำหนด) · ปรับสูตร/น้ำหนักได้ในระบบจริง
      </div>
    </div>
  )
}

function SummaryStat({ label, value, color = 'text-white' }) {
  return (
    <div className="card px-3 py-2">
      <div className="text-[10px] text-gray-400 truncate">{label}</div>
      <div className={`text-xl font-bold font-mono ${color}`}>{value.toLocaleString('th-TH')}</div>
    </div>
  )
}
