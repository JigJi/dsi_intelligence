import { useState } from 'react'
import { Send, Inbox, GitBranch, ArrowRight, ChevronRight, Building2 } from 'lucide-react'
import DispatchModal from '../components/ops/DispatchModal'
import { UNIT_BY_ID, UNIT_STATUS } from '../data/units'
import { DISPATCH_STATUS, DISPATCH_FLOW, PRECEDENCE, DISPATCH_KIND } from '../data/dissemination'
import { CATEGORIES } from '../data/categories'
import { SeverityBadge, CategoryBadge } from '../components/common/Badges'
import ClassificationBadge from '../components/common/ClassificationBadge'
import { useOps } from '../context/OpsContext'

// stepper สถานะ SENT→ACK→ACTING→REPORTED ของหน่วยเดียว
function Stepper({ status }) {
  const cur = DISPATCH_FLOW.indexOf(status)
  return (
    <div className="flex items-center gap-1">
      {DISPATCH_FLOW.map((s, i) => {
        const done = i <= cur
        const meta = DISPATCH_STATUS[s]
        return (
          <div key={s} className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: done ? meta.color : '#334155' }} />
            {i < DISPATCH_FLOW.length - 1 && (
              <span className="w-3 h-px" style={{ background: i < cur ? DISPATCH_STATUS[DISPATCH_FLOW[i + 1]].color : '#334155' }} />
            )}
          </div>
        )
      })}
    </div>
  )
}

function TargetRow({ tg, onAdvance }) {
  const u = UNIT_BY_ID[tg.unitId]
  const s = DISPATCH_STATUS[tg.status]
  const st = u ? UNIT_STATUS[u.status] : null
  if (!u) return null
  const isLast = tg.status === 'REPORTED'
  return (
    <div className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-bg-900/40 border border-bg-600/30">
      <span className="text-[11px] shrink-0" style={{ color: st.color }}>●</span>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] text-gray-200 truncate">{u.name}</div>
        <div className="text-[9px] text-gray-500 font-mono">{u.code}</div>
      </div>
      <Stepper status={tg.status} />
      <span className={`label-chip text-[10px] px-1.5 py-0.5 border shrink-0 ${s.bg} ${s.text} ${s.border}`}>{s.label}</span>
      {!isLast && (
        <button onClick={() => onAdvance(tg.unitId)}
          className="btn btn-ghost text-[10px] border border-bg-600/60 py-0.5 px-1.5 shrink-0"
          title="เลื่อนสถานะ (จำลอง)">
          <ArrowRight className="w-3 h-3" />
        </button>
      )}
    </div>
  )
}

export default function Dissemination() {
  const { queue, taskings, dispatch, advanceTarget, stats } = useOps()
  const [dispatchIntel, setDispatchIntel] = useState(null)

  return (
    <div className="p-6 space-y-4">
      {/* hero — อธิบายวงจรข่าวกรอง */}
      <div className="card p-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-56 h-56 bg-dsi-gold/10 rounded-full blur-3xl pointer-events-none -translate-y-12 translate-x-12" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-1">
            <GitBranch className="w-5 h-5 text-dsi-gold" />
            <div className="text-base font-semibold text-white">การกระจายข่าว & สั่งการ</div>
            <span className="text-[10px] text-gray-500">Intelligence Dissemination & Tasking</span>
          </div>
          <div className="text-[12px] text-gray-400 max-w-3xl">
            ขั้น "กระจาย/สั่งการ" ของวงจรข่าวกรอง — นำข่าวที่วิเคราะห์แล้วส่งถึงหน่วยปลายทางที่ถูกต้อง
            พร้อมติดตามการตอบรับและผลการปฏิบัติแบบ closed-loop
          </div>
          {/* intelligence cycle strip */}
          <div className="flex items-center gap-1.5 mt-3 text-[10px] flex-wrap">
            {['วางแผน', 'รวบรวม', 'ประมวลผล', 'วิเคราะห์', 'กระจาย/สั่งการ', 'ประเมินย้อนกลับ'].map((step, i) => (
              <div key={step} className="flex items-center gap-1.5">
                <span className={`px-2 py-1 rounded border ${i === 4 ? 'bg-dsi-gold/15 border-dsi-gold/50 text-dsi-gold font-semibold' : 'border-bg-600/50 text-gray-500'}`}>{step}</span>
                {i < 5 && <ChevronRight className="w-3 h-3 text-gray-600" />}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <Stat label="ข่าวรอกระจาย" value={stats.queue} color="text-dsi-gold" />
            <Stat label="คำสั่งทั้งหมด" value={stats.taskings} />
            <Stat label="รอตอบรับ" value={stats.pendingAck} color="text-slate-300" />
            <Stat label="กำลังดำเนินการ" value={stats.acting} color="text-dsi-amber" />
            <Stat label="รายงานกลับ" value={stats.reported} color="text-dsi-green" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-4">
        {/* รอกระจาย */}
        <div>
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-white mb-2">
            <Inbox className="w-4 h-4 text-dsi-gold" /> ข่าวรอกระจาย ({queue.length})
          </div>
          <div className="space-y-2.5">
            {queue.map(intel => {
              const cat = CATEGORIES[intel.category]
              return (
                <div key={intel.id} className="card p-3.5 hover:border-dsi-gold/40 transition-colors">
                  <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                    <SeverityBadge level={intel.severity} size="xs" />
                    <ClassificationBadge id={intel.classification} size="xs" />
                    {cat && <CategoryBadge id={intel.category} size="xs" />}
                    {intel.linkedCase && (
                      <span className="text-[10px] text-dsi-green font-mono">↳ {intel.linkedCase}</span>
                    )}
                    <span className="text-[10px] text-gray-500 font-mono ml-auto">{intel.id}</span>
                  </div>
                  <div className="text-[13px] font-medium text-white leading-snug mb-1.5">{intel.title}</div>
                  <div className="text-[11px] text-gray-400 leading-relaxed mb-2.5">{intel.summary}</div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-[10px] text-gray-500">
                      <Building2 className="w-3 h-3" /> AI แนะนำ {intel.recommendedUnits?.length || 0} หน่วย
                    </div>
                    <button onClick={() => setDispatchIntel(intel)}
                      className="btn btn-primary text-[11px] flex items-center gap-1.5">
                      <Send className="w-3 h-3" /> กระจาย / สั่งการ
                    </button>
                  </div>
                </div>
              )
            })}
            {queue.length === 0 && (
              <div className="card p-8 text-center text-[12px] text-gray-500">กระจายครบทุกข่าวแล้ว ✓</div>
            )}
          </div>
        </div>

        {/* คำสั่งที่ส่งแล้ว + ติดตามผล */}
        <div>
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-white mb-2">
            <Send className="w-4 h-4 text-dsi-cyan" /> คำสั่งที่กระจายแล้ว · ติดตามผล ({taskings.length})
          </div>
          <div className="space-y-2.5">
            {taskings.map(t => {
              const cat = CATEGORIES[t.category]
              const prec = PRECEDENCE[t.precedence]
              const kind = DISPATCH_KIND[t.kind]
              const reported = t.targets.filter(x => x.status === 'REPORTED').length
              return (
                <div key={t.id} className="card p-3.5">
                  <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                    <span className="label-chip text-[10px] px-1.5 py-0.5 border" style={{ color: prec.color, borderColor: prec.color }}>{prec.label}</span>
                    <span className="text-[10px] text-gray-400 border border-bg-600/60 rounded px-1.5 py-0.5">{kind.label}</span>
                    {t.classification && <ClassificationBadge id={t.classification} size="xs" />}
                    {cat && <CategoryBadge id={t.category} size="xs" />}
                    <span className="text-[10px] text-gray-500 font-mono ml-auto">{t.id}</span>
                  </div>
                  <div className="text-[13px] font-medium text-white leading-snug mb-1">{t.title}</div>
                  {t.note && <div className="text-[11px] text-gray-500 mb-2 leading-relaxed">“{t.note}”</div>}
                  <div className="flex items-center justify-between text-[10px] text-gray-500 mb-2">
                    <span>สั่งโดย {t.issuedBy}</span>
                    <span>รายงานกลับ <span className="text-dsi-green font-mono">{reported}/{t.targets.length}</span></span>
                  </div>
                  <div className="space-y-1.5">
                    {t.targets.map(tg => (
                      <TargetRow key={tg.unitId} tg={tg} onAdvance={(unitId) => advanceTarget(t.id, unitId)} />
                    ))}
                  </div>
                </div>
              )
            })}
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

function Stat({ label, value, color = 'text-dsi-cyan' }) {
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-bg-900/50 border border-bg-600/40">
      <span className={`font-mono font-bold ${color}`}>{value}</span>
      <span className="text-[11px] text-gray-400">{label}</span>
    </div>
  )
}
