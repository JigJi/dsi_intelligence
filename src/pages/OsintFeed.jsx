import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Radio, Filter, ExternalLink, Sparkles, Link2, Zap, EyeOff, CheckCircle2,
  Plus, AlertCircle, Activity,
} from 'lucide-react'
import { OSINT_SOURCES, OSINT_AGENT, SIGNAL_STATUS } from '../data/osint'
import { CATEGORY_LIST, SEVERITY } from '../data/categories'
import { CategoryBadge, SeverityBadge } from '../components/common/Badges'
import { useOsint } from '../context/OsintContext'
import { useCases } from '../context/CasesContext'
import CaseFormModal from '../components/case/CaseFormModal'

const STATUS_ICONS = {
  LINKED: Link2,
  TRIGGER: Zap,
  DISMISSED: EyeOff,
}

export default function OsintFeed() {
  const { signals, setStatus, linkSignalToCase, unlinkSignalFromCase } = useOsint()
  const { cases } = useCases()
  const [selectedCat, setSelectedCat] = useState('ALL')
  const [selectedSev, setSelectedSev] = useState('ALL')
  const [selectedStatus, setSelectedStatus] = useState('ALL')
  const [selectedSource, setSelectedSource] = useState('ALL')
  const [showDismissed, setShowDismissed] = useState(false)

  const [seedSignal, setSeedSignal] = useState(null)
  const [linkMenuFor, setLinkMenuFor] = useState(null)

  const filtered = useMemo(() => {
    return signals.filter(s => {
      if (!showDismissed && s.status === 'DISMISSED') return false
      if (selectedStatus !== 'ALL' && s.status !== selectedStatus) return false
      if (selectedCat !== 'ALL' && s.category !== selectedCat) return false
      if (selectedSev !== 'ALL' && s.severity !== selectedSev) return false
      if (selectedSource !== 'ALL' && s.sourceType !== selectedSource) return false
      return true
    })
  }, [signals, selectedCat, selectedSev, selectedStatus, selectedSource, showDismissed])

  const counts = useMemo(() => {
    const c = { LINKED: 0, TRIGGER: 0, DISMISSED: 0 }
    for (const s of signals) c[s.status] = (c[s.status] || 0) + 1
    return c
  }, [signals])

  const openSeedModal = (s) => setSeedSignal(s)
  const closeSeedModal = () => setSeedSignal(null)

  return (
    <div className="p-6 space-y-4" onClick={() => setLinkMenuFor(null)}>
      {/* Agent Hero Panel */}
      <div className="card p-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-dsi-cyan/10 rounded-full blur-3xl pointer-events-none -translate-y-16 translate-x-16" />
        <div className="relative flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-lg bg-dsi-cyan/15 border-2 border-dsi-cyan/40 flex items-center justify-center shadow-glow shrink-0 relative">
              <Sparkles className="w-5 h-5 text-dsi-cyan" />
              <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-dsi-green border-2 border-bg-800 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <div className="text-base font-semibold text-white">🤖 {OSINT_AGENT.name}</div>
                <span className="text-[10px] text-dsi-gold font-mono">codename: {OSINT_AGENT.codename}</span>
                <span className="text-[10px] text-gray-500 font-mono">{OSINT_AGENT.version}</span>
                <span className="flex items-center gap-1 text-[11px] text-dsi-green"><span className="live-dot" /> online · since {OSINT_AGENT.onlineSince}</span>
              </div>
              <div className="text-[12px] text-gray-400 mt-1 max-w-2xl">{OSINT_AGENT.mission}</div>
              <div className="flex items-center gap-4 mt-2 text-[11px] flex-wrap">
                <Stat icon={Radio} value={OSINT_AGENT.sourcesMonitored} label="sources" />
                <Stat icon={Activity} value={OSINT_AGENT.signalsLast24h.toLocaleString()} label="signals 24h" />
                <Stat icon={Filter} value={OSINT_AGENT.filteredOut.toLocaleString()} label="กรองทิ้ง (noise)" color="text-slate-400" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px]">
            {['LINKED', 'TRIGGER'].map(k => {
              const s = SIGNAL_STATUS[k]
              const Icon = STATUS_ICONS[k]
              return (
                <button
                  key={k}
                  onClick={() => setSelectedStatus(selectedStatus === k ? 'ALL' : k)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border transition-all ${
                    selectedStatus === k ? `${s.bg} ${s.border} ${s.text}` : 'border-bg-600/60 text-gray-400 hover:border-bg-600'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{s.short}</span>
                  <span className="font-mono font-bold">{counts[k]}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Trigger banner */}
        {counts.TRIGGER > 0 && (
          <div className="mt-3 p-3 rounded-md border border-dsi-gold/40 bg-gradient-to-r from-dsi-gold/10 to-transparent flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-dsi-gold/15 border border-dsi-gold/40 flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4 text-dsi-gold" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm text-white font-semibold">
                Agent พบ signal ที่ยังไม่เชื่อมคดี · {counts.TRIGGER} รายการ
              </div>
              <div className="text-[11px] text-gray-400">รอเจ้าหน้าที่พิจารณา · เปิดคดีใหม่ · เชื่อมคดีที่มี · หรือปิด signal ถ้าไม่เกี่ยว</div>
            </div>
            <button
              onClick={() => setSelectedStatus('TRIGGER')}
              className="btn btn-primary text-xs flex items-center gap-1.5 shrink-0"
            >
              ดู Trigger signals <AlertCircle className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="card p-3 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="w-4 h-4 text-gray-500 ml-1" />
          <div className="text-xs text-gray-400 mr-1">Category:</div>
          <button onClick={() => setSelectedCat('ALL')} className={`btn ${selectedCat === 'ALL' ? 'btn-primary' : 'btn-ghost'}`}>ทุกหมวด</button>
          {CATEGORY_LIST.map(c => (
            <button key={c.id} onClick={() => setSelectedCat(c.id)} className={`btn ${selectedCat === c.id ? 'btn-primary' : 'btn-ghost'}`}>{c.short}</button>
          ))}
          <button
            onClick={() => setShowDismissed(v => !v)}
            className={`btn text-[11px] ml-auto ${showDismissed ? 'btn-primary' : 'btn-ghost'}`}
          >
            {showDismissed ? '✓ ' : ''}แสดง Dismissed ({counts.DISMISSED})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-bg-600/40">
          <div className="text-xs text-gray-400 ml-6 mr-1">ความรุนแรง:</div>
          <button
            onClick={() => setSelectedSev('ALL')}
            className={`btn text-[11px] ${selectedSev === 'ALL' ? 'btn-primary' : 'btn-ghost'}`}
          >
            ทุกระดับ
          </button>
          {Object.entries(SEVERITY).map(([k, s]) => {
            const active = selectedSev === k
            return (
              <button
                key={k}
                onClick={() => setSelectedSev(k)}
                className={`label-chip text-[11px] px-2 py-1 border transition-all ${
                  active ? `${s.bg} ${s.border} ${s.text} font-semibold` : 'border-bg-600/60 text-gray-400 hover:border-bg-600'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.color }} />
                {s.label}
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="text-gray-500 mr-1 ml-1">Source:</span>
          <button
            onClick={() => setSelectedSource('ALL')}
            className={`px-2 py-1 rounded ${selectedSource === 'ALL' ? 'bg-dsi-cyan/15 text-dsi-cyan border border-dsi-cyan/40' : 'text-gray-500 hover:text-gray-300'}`}
          >
            ทั้งหมด
          </button>
          {OSINT_SOURCES.map(src => (
            <button
              key={src.id}
              onClick={() => setSelectedSource(selectedSource === src.id ? 'ALL' : src.id)}
              className={`flex items-center gap-1 px-2 py-1 rounded ${
                selectedSource === src.id ? 'bg-dsi-cyan/15 text-dsi-cyan border border-dsi-cyan/40' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-dsi-green" />
              {src.label}
              <span className="text-[10px] text-gray-600">{src.count}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="text-xs text-gray-500 px-1">
        แสดง <span className="text-white font-mono">{filtered.length}</span> / {signals.length} signals
      </div>

      {/* Signal cards */}
      <div className="space-y-3">
        {filtered.map(s => (
          <SignalCard
            key={s.id}
            signal={s}
            cases={cases}
            onCreateCase={openSeedModal}
            onSetStatus={setStatus}
            onLinkToCase={linkSignalToCase}
            onUnlinkFromCase={unlinkSignalFromCase}
            linkMenuOpen={linkMenuFor === s.id}
            onToggleLinkMenu={(e) => { e.stopPropagation(); setLinkMenuFor(linkMenuFor === s.id ? null : s.id) }}
          />
        ))}
        {filtered.length === 0 && (
          <div className="card p-10 text-center text-gray-500 text-sm">ไม่มี signal ที่ตรง filter</div>
        )}
      </div>

      <CaseFormModal open={!!seedSignal} onClose={closeSeedModal} seedFromSignal={seedSignal} />
    </div>
  )
}

function Stat({ icon: Icon, value, label, color = 'text-gray-300' }) {
  return (
    <div className="flex items-center gap-1.5">
      <Icon className="w-3 h-3 text-gray-500" />
      <span className={`font-mono font-semibold ${color}`}>{value}</span>
      <span className="text-gray-500">{label}</span>
    </div>
  )
}

function SignalCard({
  signal, cases, onCreateCase, onSetStatus, onLinkToCase, onUnlinkFromCase,
  linkMenuOpen, onToggleLinkMenu,
}) {
  const s = signal
  const statusMeta = SIGNAL_STATUS[s.status]
  const StatusIcon = STATUS_ICONS[s.status]
  const isOrphan = s.linkedCases.length === 0

  return (
    <div className="card card-hover p-4 relative">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className={`label-chip text-xs px-2 py-0.5 border font-semibold ${statusMeta.bg} ${statusMeta.text} ${statusMeta.border}`}>
              <StatusIcon className="w-3 h-3" />
              {statusMeta.label}
            </span>
            <SeverityBadge level={s.severity} />
            <CategoryBadge id={s.category} />
            <div className="text-[11px] text-gray-500">
              <span className="text-dsi-cyan">{s.source}</span>
              <span className="mx-1">·</span>
              <span className="font-mono">{new Date(s.timestamp).toLocaleString('th-TH', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
              <span className="mx-1">·</span>
              <span className="font-mono text-gray-600">{s.id}</span>
            </div>
          </div>

          <h3 className="text-[15px] font-semibold text-white mb-1.5 leading-tight">{s.title}</h3>
          <p className="text-sm text-gray-400 mb-3 leading-relaxed">{s.snippet}</p>

          <div className="flex flex-wrap items-center gap-3 text-[11px] mb-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Sparkles className="w-3 h-3 text-dsi-cyan" />
              <span className="text-gray-500">AI Entities:</span>
              {s.entities.map((e, i) => (
                <span key={i} className="px-1.5 py-0.5 rounded bg-dsi-cyan/10 text-dsi-cyan border border-dsi-cyan/30">{e}</span>
              ))}
            </div>
          </div>

          {s.linkedCases.length > 0 && (
            <div className="flex items-center gap-2 text-[11px] mb-2 flex-wrap">
              <Link2 className="w-3 h-3 text-dsi-green" />
              <span className="text-gray-500">เชื่อมกับคดี:</span>
              {s.linkedCases.map(c => (
                <span key={c} className="inline-flex items-center gap-1">
                  <Link to={`/cases/${c}`} className="text-dsi-green font-mono hover:underline">{c}</Link>
                  <button
                    onClick={() => onUnlinkFromCase(s.id, c)}
                    className="text-gray-600 hover:text-red-400 text-[10px]"
                    title="ปลดการเชื่อม"
                  >×</button>
                </span>
              ))}
            </div>
          )}

          {/* Agent recommendation for TRIGGER (orphan) */}
          {s.status === 'TRIGGER' && (
            <div className="mt-3 p-2.5 rounded border border-dsi-gold/30 bg-dsi-gold/5 flex items-start gap-2">
              <Zap className="w-3.5 h-3.5 text-dsi-gold shrink-0 mt-0.5" />
              <div className="text-[11px] text-gray-300 leading-relaxed">
                <span className="text-dsi-gold font-semibold">Agent แจ้ง:</span> signal นี้ยังไม่เชื่อมกับคดีใดในระบบ · ดูแล้วตัดสินใจว่าจะเปิดคดีใหม่ · เชื่อมกับคดีที่มี · หรือปิดทิ้งถ้าไม่เกี่ยว
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0 text-right w-28">
          <div className="text-[10px] text-gray-500 uppercase tracking-widest">Confidence</div>
          <div className="text-2xl font-bold text-white font-mono">{s.confidence}<span className="text-xs text-gray-500">%</span></div>
          <div className="w-full h-1 bg-bg-700 rounded-full mt-1 overflow-hidden">
            <div className="h-full" style={{
              width: `${s.confidence}%`,
              background: s.confidence > 85 ? '#10b981' : s.confidence > 70 ? '#f59e0b' : '#64748b',
            }} />
          </div>
          <a href="#" className="inline-flex items-center gap-1 text-[11px] text-dsi-cyan mt-3 hover:underline">
            ดูที่มา <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Action bar */}
      <div className="mt-3 pt-3 border-t border-bg-600/40 flex items-center gap-2 flex-wrap relative">
        {s.status !== 'DISMISSED' && (
          <>
            {isOrphan && (
              <button
                onClick={() => onCreateCase(s)}
                className="btn btn-primary flex items-center gap-1.5 text-xs"
              >
                <Plus className="w-3 h-3" />
                เปิดคดีจาก signal นี้
              </button>
            )}

            <div className="relative">
              <button
                onClick={onToggleLinkMenu}
                className="btn btn-ghost flex items-center gap-1.5 text-xs border border-bg-600/60"
              >
                <Link2 className="w-3 h-3" />
                {isOrphan ? 'เชื่อมคดีที่มี' : 'เชื่อมคดีเพิ่ม'}
              </button>
              {linkMenuOpen && (
                <div className="absolute left-0 top-9 z-20 w-80 max-h-80 overflow-y-auto card bg-bg-800 py-1 shadow-xl" onClick={e => e.stopPropagation()}>
                  <div className="px-3 py-1.5 text-[10px] text-gray-500 uppercase tracking-widest border-b border-bg-600/40">เลือกคดี</div>
                  {cases.filter(c => !s.linkedCases.includes(c.id)).map(c => (
                    <button
                      key={c.id}
                      onClick={() => { onLinkToCase(s.id, c.id); onToggleLinkMenu({ stopPropagation: () => {} }) }}
                      className="w-full text-left px-3 py-1.5 text-xs hover:bg-bg-700 flex items-start gap-2"
                    >
                      <span className="text-dsi-cyan font-mono text-[10px] shrink-0 mt-0.5">{c.id}</span>
                      <span className="text-gray-300 truncate">{c.title}</span>
                    </button>
                  ))}
                  {cases.filter(c => !s.linkedCases.includes(c.id)).length === 0 && (
                    <div className="px-3 py-4 text-center text-[11px] text-gray-500">เชื่อมกับทุกคดีแล้ว</div>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => onSetStatus(s.id, 'DISMISSED')}
              className="btn btn-ghost flex items-center gap-1.5 text-xs text-gray-500 hover:text-red-400 ml-auto"
            >
              <EyeOff className="w-3 h-3" />
              Dismiss
            </button>
          </>
        )}
        {s.status === 'DISMISSED' && (
          <button
            onClick={() => onSetStatus(s.id, 'TRIGGER')}
            className="btn btn-ghost flex items-center gap-1.5 text-xs border border-bg-600/60"
          >
            <CheckCircle2 className="w-3 h-3" />
            กู้คืน signal
          </button>
        )}
      </div>
    </div>
  )
}
