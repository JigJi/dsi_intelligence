import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertOctagon, Briefcase, Flame, ChevronRight, ExternalLink, MapPin,
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts'
import ThaiMap from '../components/common/ThaiMap'
import { CASES_BY_PROVINCE, CATEGORY_BREAKDOWN, TOTAL_CASES } from '../data/provinceCases'
import { KPI_TODAY, CASES_BY_CATEGORY, CASES_BY_SEVERITY } from '../data/kpi'
import { OSINT_SIGNALS } from '../data/osint'
import { useCases } from '../context/CasesContext'
import { useOsint } from '../context/OsintContext'
import { CATEGORIES } from '../data/categories'
import { CategoryBadge, SeverityBadge } from '../components/common/Badges'

// id (snake_case) ↔ ชื่อไทย · สำหรับ mapping คดีกับจังหวัด
const PROVINCE_NAMES_TH = {
  bangkok_metropolis: 'กรุงเทพมหานคร', phuket: 'ภูเก็ต', chon_buri: 'ชลบุรี', chiang_mai: 'เชียงใหม่',
  chiang_rai: 'เชียงราย', khon_kaen: 'ขอนแก่น', nonthaburi: 'นนทบุรี', songkhla: 'สงขลา',
  tak: 'ตาก', trat: 'ตราด', nakhon_ratchasima: 'นครราชสีมา', samut_sakhon: 'สมุทรสาคร',
  pathum_thani: 'ปทุมธานี', chachoengsao: 'ฉะเชิงเทรา',
}
const CASE_PROVINCE_ID = {
  'กรุงเทพมหานคร': 'bangkok_metropolis', 'ภูเก็ต': 'phuket', 'ชลบุรี': 'chon_buri', 'เชียงใหม่': 'chiang_mai',
  'ตาก': 'tak', 'ตราด': 'trat', 'สมุทรสาคร': 'samut_sakhon', 'ปทุมธานี': 'pathum_thani',
}

function MiniKpi({ label, value, unit, accent = 'text-dsi-cyan' }) {
  return (
    <div className="card px-3 py-2 flex items-center justify-between gap-3 min-w-0">
      <div className="text-[11px] text-gray-400 truncate">{label}</div>
      <div className="flex items-baseline gap-1 shrink-0">
        <div className={`text-lg font-bold font-mono ${accent}`}>{value.toLocaleString('th-TH')}</div>
        {unit && <div className="text-[10px] text-gray-500">{unit}</div>}
      </div>
    </div>
  )
}

export default function CommandCenter() {
  const { cases: CASES } = useCases()
  const { signals } = useOsint()
  const triggerCount = signals.filter(s => s.status === 'TRIGGER').length
  const [selectedId, setSelectedId] = useState(null)
  const [hoveredId, setHoveredId] = useState(null)
  const selectedName = selectedId ? PROVINCE_NAMES_TH[selectedId] || selectedId : null
  const selectedCount = selectedId ? (CASES_BY_PROVINCE[selectedId] || 0) : 0
  const selectedBreakdown = selectedId ? CATEGORY_BREAKDOWN[selectedId] : null

  const casesInProvince = useMemo(() => {
    if (!selectedId) return []
    return CASES.filter(c => CASE_PROVINCE_ID[c.province] === selectedId)
  }, [selectedId, CASES])

  const osintInProvince = useMemo(() => {
    if (!selectedId) return []
    const caseIds = casesInProvince.map(c => c.id)
    return OSINT_SIGNALS.filter(s => s.linkedCases.some(id => caseIds.includes(id)))
  }, [selectedId, casesInProvince])

  const topProvinces = useMemo(() => {
    return Object.entries(CASES_BY_PROVINCE)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([id, count]) => ({ id, count, name: PROVINCE_NAMES_TH[id] || id }))
  }, [])

  const criticalCases = useMemo(() => CASES.filter(c => c.severity === 'CRITICAL').slice(0, 3), [CASES])
  const topSignals = OSINT_SIGNALS.filter(s => s.severity === 'CRITICAL' || s.severity === 'HIGH').slice(0, 4)

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 64px)' }}>
      {/* Agent trigger banner */}
      {triggerCount > 0 && (
        <div className="px-6 pt-3 shrink-0">
          <Link to="/osint" className="block card p-2.5 border-dsi-gold/40 bg-gradient-to-r from-dsi-gold/10 via-transparent to-transparent hover:border-dsi-gold/60 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-dsi-gold/15 border border-dsi-gold/40 flex items-center justify-center shrink-0">
                <span className="text-[11px]">🤖</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] text-white leading-tight">
                  <span className="font-semibold text-dsi-gold">Cyber Agent:</span>{' '}
                  พบ <span className="font-bold">{triggerCount} trigger signals</span> รอการตัดสินใจ — severity สูง · ยังไม่มีคดีที่ตรงในระบบ
                </div>
              </div>
              <div className="text-[11px] text-dsi-gold shrink-0">ดูที่ Cyber Agent →</div>
            </div>
          </Link>
        </div>
      )}

      {/* Compact KPI strip */}
      <div className="px-6 pt-3 pb-2 shrink-0">
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          <MiniKpi label="คดี active" value={KPI_TODAY.activeCases.value} />
          <MiniKpi label="ผู้ต้องสงสัย" value={KPI_TODAY.suspects.value} />
          <MiniKpi label="ยึดทรัพย์" value={KPI_TODAY.seizedValue.value} unit="ลบ." accent="text-dsi-gold" />
          <MiniKpi label="Alert วิกฤต" value={KPI_TODAY.alerts.value} accent="text-dsi-red" />
          <MiniKpi label="Cyber 24h" value={KPI_TODAY.osintSignals.value} />
          <MiniKpi label="จับกุม (เดือน)" value={KPI_TODAY.arrests.value} accent="text-dsi-green" />
        </div>
      </div>

      {/* Map + Info panel */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1.55fr_1fr] gap-3 px-6 pb-4">
        {/* Map (left) */}
        <div className="card overflow-hidden relative flex flex-col min-h-0">
          <div className="px-4 py-2.5 border-b border-bg-600/60 flex items-center justify-between shrink-0">
            <div>
              <div className="text-sm font-semibold text-white">Thailand Threat Map</div>
              <div className="text-[11px] text-gray-400">คลิกจังหวัดเพื่อดูข้อมูลในแผงด้านขวา · hover = tooltip</div>
            </div>
            <div className="text-[11px] text-gray-400">
              รวม <span className="text-dsi-cyan font-mono font-semibold">{TOTAL_CASES.toLocaleString('th-TH')}</span> / 77 จว.
            </div>
          </div>
          <div className="flex-1 relative">
            <ThaiMap
              selectedId={selectedId}
              highlightedId={hoveredId}
              onSelect={setSelectedId}
            />
          </div>
        </div>

        {/* Info panel (right) */}
        <div className="card overflow-hidden flex flex-col min-h-0">
          {selectedId ? (
            <ProvinceView
              name={selectedName}
              count={selectedCount}
              breakdown={selectedBreakdown}
              cases={casesInProvince}
              osint={osintInProvince}
              onClear={() => setSelectedId(null)}
            />
          ) : (
            <NationwideView
              topProvinces={topProvinces}
              criticalCases={criticalCases}
              topSignals={topSignals}
              onPickProvince={setSelectedId}
              onHoverProvince={setHoveredId}
            />
          )}
        </div>
      </div>
    </div>
  )
}

function NationwideView({ topProvinces, criticalCases, topSignals, onPickProvince, onHoverProvince }) {
  return (
    <>
      <div className="px-4 py-2.5 border-b border-bg-600/60 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-dsi-cyan" />
          <div className="text-sm font-semibold text-white">ภาพรวมประเทศ</div>
        </div>
        <div className="text-[11px] text-gray-500">เลือกจังหวัดเพื่อเจาะลึก</div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* Category donut + Severity donut side by side */}
        <div className="grid grid-cols-2 gap-2">
          <div className="card p-2.5">
            <div className="text-[11px] text-gray-400 mb-1">คดีแยกหมวด</div>
            <ResponsiveContainer width="100%" height={110}>
              <PieChart>
                <Pie data={CASES_BY_CATEGORY} dataKey="count" nameKey="category" cx="50%" cy="50%" innerRadius={26} outerRadius={46} paddingAngle={2}>
                  {CASES_BY_CATEGORY.map((e) => <Cell key={e.id} fill={CATEGORIES[e.id].color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#0a1224', border: '1px solid #18254a', borderRadius: 6, fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[10px] mt-1">
              {CASES_BY_CATEGORY.map(e => (
                <div key={e.id} className="flex items-center gap-1 truncate">
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: CATEGORIES[e.id].color }} />
                  <span className="text-gray-400 truncate">{e.category}</span>
                  <span className="text-white font-mono ml-auto">{e.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-2.5">
            <div className="text-[11px] text-gray-400 mb-1">คดีแยกตามความรุนแรง</div>
            <ResponsiveContainer width="100%" height={110}>
              <PieChart>
                <Pie data={CASES_BY_SEVERITY} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={26} outerRadius={46} paddingAngle={2}>
                  {CASES_BY_SEVERITY.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#0a1224', border: '1px solid #18254a', borderRadius: 6, fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[10px] mt-1">
              {CASES_BY_SEVERITY.map(s => (
                <div key={s.name} className="flex items-center gap-1 truncate">
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: s.color }} />
                  <span className="text-gray-400 truncate">{s.name}</span>
                  <span className="text-white font-mono ml-auto">{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top provinces */}
        <div>
          <div className="flex items-center gap-1.5 text-[11px] text-gray-500 uppercase tracking-widest mb-1.5 px-1">
            <Flame className="w-3 h-3 text-dsi-red" /> พื้นที่เสี่ยงสูง Top 10
          </div>
          <div className="space-y-1">
            {topProvinces.map((p, i) => (
              <button
                key={p.id}
                onClick={() => onPickProvince(p.id)}
                onMouseEnter={() => onHoverProvince?.(p.id)}
                onMouseLeave={() => onHoverProvince?.(null)}
                className="w-full flex items-center gap-2 p-1.5 rounded hover:bg-bg-700/60 text-left transition-colors group"
              >
                <div className="w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold bg-dsi-cyan/15 text-dsi-cyan shrink-0">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-gray-200 truncate group-hover:text-white">{p.name}</div>
                    <div className="text-xs text-white font-mono shrink-0">{p.count}</div>
                  </div>
                  <div className="h-1 bg-bg-900 rounded-full overflow-hidden mt-0.5">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, (p.count / topProvinces[0].count) * 100)}%`,
                        background: p.count >= 60 ? '#e23c3c' : p.count >= 30 ? '#f59e0b' : '#22d3ee',
                      }}
                    />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Critical alerts */}
        <div>
          <div className="flex items-center justify-between px-1 mb-1.5">
            <div className="flex items-center gap-1.5 text-[11px] text-gray-500 uppercase tracking-widest">
              <AlertOctagon className="w-3 h-3 text-dsi-red" />
              Alert วิกฤต
              <span className="live-dot ml-0.5" />
            </div>
            <Link to="/osint" className="text-[10px] text-dsi-cyan hover:underline">ทั้งหมด →</Link>
          </div>
          <div className="space-y-1.5">
            {topSignals.map(s => (
              <div key={s.id} className="p-2 rounded-md border border-bg-600/60 hover:border-dsi-cyan/40 transition-colors cursor-pointer bg-bg-900/40">
                <div className="flex items-start justify-between gap-2 mb-0.5">
                  <SeverityBadge level={s.severity} size="xs" />
                  <div className="text-[10px] text-gray-500 font-mono shrink-0">{new Date(s.timestamp).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}</div>
                </div>
                <div className="text-[12px] text-white leading-tight">{s.title}</div>
                <div className="flex items-center gap-1.5 text-[10px] text-gray-500 mt-1">
                  <span>{s.source}</span>
                  <span>·</span>
                  <CategoryBadge id={s.category} size="xs" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Critical cases */}
        <div>
          <div className="flex items-center justify-between px-1 mb-1.5">
            <div className="text-[11px] text-gray-500 uppercase tracking-widest">คดีระดับวิกฤต</div>
            <Link to="/cases" className="text-[10px] text-dsi-cyan hover:underline">ทั้งหมด →</Link>
          </div>
          <div className="space-y-1.5">
            {criticalCases.map(c => (
              <Link to={`/cases/${c.id}`} key={c.id} className="block p-2 rounded border border-bg-600/60 hover:border-dsi-cyan/40 transition-colors bg-bg-900/40 group">
                <div className="flex items-center gap-1 mb-0.5">
<SeverityBadge level={c.severity} size="xs" />
                  <CategoryBadge id={c.category} size="xs" />
                  <ChevronRight className="w-3 h-3 text-gray-500 ml-auto group-hover:text-dsi-cyan" />
                </div>
                <div className="text-[12px] text-white leading-tight">{c.title}</div>
                <div className="text-[10px] text-gray-500 font-mono mt-0.5">{c.id} · {c.province}</div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

function ProvinceView({ name, count, breakdown, cases, osint, onClear }) {
  return (
    <>
      <div className="px-4 py-2.5 border-b border-bg-600/60 flex items-center justify-between shrink-0 bg-gradient-to-r from-dsi-cyan/10 to-transparent">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="w-4 h-4 text-dsi-cyan shrink-0" />
          <div className="min-w-0">
            <div className="text-sm font-semibold text-white truncate">{name}</div>
            <div className="text-[11px] text-gray-400">จังหวัดที่เลือก</div>
          </div>
        </div>
        <button onClick={onClear} className="text-[11px] text-gray-400 hover:text-white underline shrink-0">
          ล้าง
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* Big number */}
        <div className="card p-3 text-center bg-dsi-cyan/5 border-dsi-cyan/30">
          <div className="text-[10px] text-gray-400 uppercase tracking-widest">คดี active</div>
          <div className="text-4xl font-bold text-dsi-cyan font-mono mt-1">{count}</div>
          <div className="text-[10px] text-gray-500 mt-0.5">ในฐานข้อมูล DSI</div>
        </div>

        {/* Breakdown */}
        {breakdown && (
          <div>
            <div className="text-[11px] text-gray-500 uppercase tracking-widest mb-1.5 px-1">แยกตามหมวด</div>
            <div className="space-y-1.5">
              {Object.entries(breakdown)
                .filter(([, v]) => v > 0)
                .sort((a, b) => b[1] - a[1])
                .map(([k, v]) => {
                  const c = CATEGORIES[k]
                  const pct = (v / count) * 100
                  return (
                    <div key={k} className="text-xs px-1">
                      <div className="flex items-center justify-between mb-0.5">
                        <div className="flex items-center gap-1.5">
                          <div className="w-2 h-2 rounded-full" style={{ background: c.color }} />
                          <span className="text-gray-300">{c.label}</span>
                        </div>
                        <span className="text-white font-mono">{v} <span className="text-gray-500 text-[10px]">({pct.toFixed(0)}%)</span></span>
                      </div>
                      <div className="h-1.5 bg-bg-900 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: c.color }} />
                      </div>
                    </div>
                  )
                })}
            </div>
          </div>
        )}

        {/* Cases in province */}
        {cases.length > 0 ? (
          <div>
            <div className="flex items-center justify-between px-1 mb-1.5">
              <div className="flex items-center gap-1.5 text-[11px] text-gray-500 uppercase tracking-widest">
                <Briefcase className="w-3 h-3" /> คดีในพื้นที่ ({cases.length})
              </div>
            </div>
            <div className="space-y-1.5">
              {cases.map(c => (
                <Link key={c.id} to={`/cases/${c.id}`} className="block p-2 rounded border border-bg-600/60 hover:border-dsi-cyan/40 transition-colors bg-bg-900/40 group">
                  <div className="flex items-center gap-1 mb-0.5">
    <SeverityBadge level={c.severity} size="xs" />
                    <CategoryBadge id={c.category} size="xs" />
                    <ChevronRight className="w-3 h-3 text-gray-500 ml-auto group-hover:text-dsi-cyan" />
                  </div>
                  <div className="text-[12px] text-white leading-tight">{c.title}</div>
                  <div className="text-[10px] text-gray-500 font-mono mt-0.5">{c.id}</div>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center text-[11px] text-gray-500 py-4 border border-bg-600/40 rounded-md">
            ยังไม่มีคดีที่ map กับจังหวัดนี้ใน mock data
          </div>
        )}

        {/* OSINT in province */}
        {osint.length > 0 && (
          <div>
            <div className="flex items-center gap-1.5 text-[11px] text-gray-500 uppercase tracking-widest mb-1.5 px-1">
              <ExternalLink className="w-3 h-3" /> Cyber signals ที่เกี่ยวข้อง ({osint.length})
            </div>
            <div className="space-y-1.5">
              {osint.slice(0, 5).map(s => (
                <div key={s.id} className="p-2 rounded border border-bg-600/60 bg-bg-900/40">
                  <div className="flex items-center gap-1 mb-0.5">
                    <SeverityBadge level={s.severity} size="xs" />
                    <CategoryBadge id={s.category} size="xs" />
                    <span className="text-[10px] text-gray-500 ml-auto">{s.source}</span>
                  </div>
                  <div className="text-[12px] text-white leading-tight">{s.title}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
