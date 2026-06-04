import { useState, useRef, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import ForceGraph2D from 'react-force-graph-2d'
import {
  Network, User, Building2, Landmark, Wallet, Phone, Server, Sparkles, X,
  Briefcase, Globe, ExternalLink, AlertTriangle, RefreshCw, Maximize2,
} from 'lucide-react'
import { ENTITIES, ENTITY_LINKS, ENTITY_TYPE_META } from '../data/entities'
import { useCases } from '../context/CasesContext'
import { CATEGORIES } from '../data/categories'
import { CategoryBadge, SeverityBadge } from '../components/common/Badges'

const ICONS = { person: User, company: Building2, account: Landmark, wallet: Wallet, phone: Phone, ip: Server }
const SEV_COLOR = { CRITICAL: '#e23c3c', HIGH: '#f59e0b', MEDIUM: '#22d3ee', LOW: '#64748b' }

// Lucide SVG paths (viewBox 0 0 24 24) — ตรงกับ icons ที่ใช้ใน filter chips
const LUCIDE_SVG = {
  person: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  company: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/></svg>`,
  account: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>`,
  wallet: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>`,
  phone: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  ip: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/></svg>`,
}

// Cache HTMLImageElement per icon (lazily loaded)
const iconImageCache = {}
function getIconImage(type) {
  if (iconImageCache[type]) return iconImageCache[type]
  const svg = LUCIDE_SVG[type]
  if (!svg) return null
  const img = new Image()
  img.src = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
  iconImageCache[type] = img
  return img
}

// Pre-warm (trigger load before first render)
if (typeof window !== 'undefined') {
  Object.keys(LUCIDE_SVG).forEach(getIconImage)
}

export default function EntityGraph() {
  const { cases } = useCases()
  const fgRef = useRef()
  const containerRef = useRef()
  const [dims, setDims] = useState({ w: 800, h: 600 })
  const [selectedEntity, setSelectedEntity] = useState(null)
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [caseId, setCaseId] = useState('ALL')

  const isAllCases = caseId === 'ALL'

  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        const r = containerRef.current.getBoundingClientRect()
        setDims({ w: r.width, h: r.height })
      }
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  // Configure d3 forces: moderate repulsion so nodes spread but stay in view
  useEffect(() => {
    if (!fgRef.current) return
    const fg = fgRef.current
    const charge = fg.d3Force('charge')
    const link = fg.d3Force('link')
    const center = fg.d3Force('center')
    if (charge) charge.strength(isAllCases ? -500 : -300).distanceMax(600)
    if (link) link.distance(isAllCases ? 140 : 90).strength(0.3)
    if (center) center.strength(0.08)
    fg.d3ReheatSimulation()
  }, [isAllCases, caseId])

  const resetLayout = () => {
    if (!fgRef.current || !data) return
    // Unpin all nodes + reheat
    for (const n of data.nodes) { n.fx = undefined; n.fy = undefined }
    fgRef.current.d3ReheatSimulation()
  }

  // Clear selected entity when switching views
  useEffect(() => { setSelectedEntity(null) }, [caseId])

  const typeCounts = useMemo(() => {
    const c = {}
    ENTITIES.forEach(e => { c[e.type] = (c[e.type] || 0) + 1 })
    return c
  }, [])

  // ===== ALL CASES → Case-network graph =====
  const caseGraphData = useMemo(() => {
    if (!isAllCases) return null

    // For each entity, all cases it appears in → pairs connected
    const pairKey = (a, b) => a < b ? `${a}|${b}` : `${b}|${a}`
    const pairs = new Map() // key → { sharedEntities, suggestedBridges, entityIds:Set }

    for (const e of ENTITIES) {
      const ids = e.cases
      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          const key = pairKey(ids[i], ids[j])
          const cur = pairs.get(key) || { sharedEntities: 0, suggestedBridges: 0, entityIds: new Set() }
          cur.sharedEntities += 1
          cur.entityIds.add(e.id)
          pairs.set(key, cur)
        }
      }
    }

    // AI-suggested entity links add "soft" bridges between cases
    for (const l of ENTITY_LINKS.filter(l => l.suggested)) {
      const src = ENTITIES.find(e => e.id === l.source)
      const tgt = ENTITIES.find(e => e.id === l.target)
      if (!src || !tgt) continue
      for (const ca of src.cases) {
        for (const cb of tgt.cases) {
          if (ca === cb) continue
          const key = pairKey(ca, cb)
          const cur = pairs.get(key) || { sharedEntities: 0, suggestedBridges: 0, entityIds: new Set() }
          cur.suggestedBridges += 1
          pairs.set(key, cur)
        }
      }
    }

    // Nodes: only cases that have at least 1 entity (otherwise node is isolated)
    const caseIdsWithEntities = new Set(ENTITIES.flatMap(e => e.cases))
    const nodes = cases
      .filter(c => caseIdsWithEntities.has(c.id))
      .map(c => {
        const entityCount = ENTITIES.filter(e => e.cases.includes(c.id)).length
        const cat = CATEGORIES[c.category]
        const sevWeight = { CRITICAL: 8, HIGH: 6, MEDIUM: 4, LOW: 3 }[c.severity] || 4
        return {
          id: c.id,
          _type: 'case',
          label: c.title,
          color: cat.color,
          val: 3 + sevWeight * 0.3 + entityCount * 0.2,
          case: c,
          entityCount,
          categoryColor: cat.color,
          severityColor: SEV_COLOR[c.severity],
        }
      })

    const nodeIds = new Set(nodes.map(n => n.id))
    const links = []
    for (const [key, meta] of pairs.entries()) {
      const [a, b] = key.split('|')
      if (!nodeIds.has(a) || !nodeIds.has(b)) continue
      const total = meta.sharedEntities + meta.suggestedBridges
      links.push({
        source: a,
        target: b,
        strength: Math.min(total + 1, 6),
        suggested: meta.sharedEntities === 0 && meta.suggestedBridges > 0,
        sharedEntities: meta.sharedEntities,
        suggestedBridges: meta.suggestedBridges,
        entityIds: [...meta.entityIds],
      })
    }

    return { nodes, links }
  }, [isAllCases, cases])

  // ===== SINGLE CASE → Entity graph =====
  const entityGraphData = useMemo(() => {
    if (isAllCases) return null
    const directIds = new Set(ENTITIES.filter(n => n.cases.includes(caseId)).map(n => n.id))
    const neighbors = new Set()
    for (const l of ENTITY_LINKS) {
      if (directIds.has(l.source) && !directIds.has(l.target)) neighbors.add(l.target)
      if (directIds.has(l.target) && !directIds.has(l.source)) neighbors.add(l.source)
    }
    const visible = new Set([...directIds, ...neighbors])
    let nodes = ENTITIES.filter(n => visible.has(n.id))
    if (typeFilter !== 'ALL') nodes = nodes.filter(n => n.type === typeFilter)
    const visibleIds = new Set(nodes.map(n => n.id))
    const mappedNodes = nodes.map(n => {
      const inCase = n.cases.includes(caseId)
      return {
        ...n,
        _type: 'entity',
        color: ENTITY_TYPE_META[n.type].color,
        val: 5 + (n.risk / 16),
        _inCase: inCase,
        _neighbor: !inCase,
      }
    })
    const mappedLinks = ENTITY_LINKS.filter(l => visibleIds.has(l.source) && visibleIds.has(l.target))
    return { nodes: mappedNodes, links: mappedLinks }
  }, [isAllCases, caseId, typeFilter])

  const data = caseGraphData || entityGraphData
  const selectedCase = !isAllCases ? cases.find(c => c.id === caseId) : null

  const onNodeClick = (n) => {
    if (n._type === 'case') {
      setCaseId(n.id) // drill-down
    } else {
      setSelectedEntity(n)
      fgRef.current.centerAt(n.x, n.y, 600)
      fgRef.current.zoom(2, 600)
    }
  }

  return (
    <div className="p-6 grid grid-cols-1 lg:grid-cols-4 gap-4" style={{ height: 'calc(100vh - 64px)' }}>
      {/* LEFT — Case list */}
      <div className="card flex flex-col overflow-hidden min-h-0">
        <div className="px-4 py-3 border-b border-bg-600/60 shrink-0">
          <div className="flex items-center gap-2 mb-1">
            <Briefcase className="w-4 h-4 text-dsi-cyan" />
            <div className="text-sm font-semibold text-white">เลือกคดี</div>
          </div>
          <div className="text-[11px] text-gray-400">"ทุกคดี" = network ของคดี · คดีเดียว = entities ของคดี</div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          <button
            onClick={() => setCaseId('ALL')}
            className={`w-full text-left p-2.5 rounded-md border transition-colors ${
              isAllCases ? 'bg-dsi-cyan/15 border-dsi-cyan/50 text-white shadow-glow' : 'border-bg-600/60 hover:border-bg-600 text-gray-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-dsi-cyan" />
              <div className="flex-1">
                <div className="text-sm font-semibold">ทุกคดี · Case Network</div>
                <div className="text-[10px] text-gray-500">ดูความสัมพันธ์ระหว่างคดี</div>
              </div>
            </div>
          </button>

          <div className="px-2 pt-3 pb-1 text-[10px] text-gray-500 uppercase tracking-widest">คดีทั้งหมด ({cases.length})</div>

          {cases.map(c => {
            const entCount = ENTITIES.filter(e => e.cases.includes(c.id)).length
            const active = caseId === c.id
            return (
              <button
                key={c.id}
                onClick={() => setCaseId(c.id)}
                className={`w-full text-left p-2.5 rounded-md border transition-colors ${
                  active ? 'bg-dsi-cyan/10 border-dsi-cyan/50 shadow-glow' : 'border-bg-600/60 hover:border-bg-600'
                }`}
              >
                <div className="flex items-center gap-1 mb-1 flex-wrap">
                  <SeverityBadge level={c.severity} size="xs" />
                  <CategoryBadge id={c.category} size="xs" />
                </div>
                <div className={`text-[12px] leading-tight mb-0.5 ${active ? 'text-white font-medium' : 'text-gray-300'}`}>
                  {c.title}
                </div>
                <div className="flex items-center justify-between text-[10px] text-gray-500">
                  <span className="font-mono text-dsi-cyan">{c.id}</span>
                  <span>{entCount} entities</span>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* CENTER — Graph */}
      <div className="lg:col-span-2 card overflow-hidden flex flex-col min-h-0">
        <div className="px-4 py-2.5 border-b border-bg-600/60 flex items-center justify-between gap-2 flex-wrap shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Network className="w-4 h-4 text-dsi-cyan" />
            {selectedCase ? (
              <div className="min-w-0">
                <div className="text-sm font-semibold text-white truncate">{selectedCase.title}</div>
                <div className="text-[11px] text-gray-500 font-mono">{selectedCase.id} · {data?.nodes.length || 0} entities · {data?.links.length || 0} links</div>
              </div>
            ) : (
              <div>
                <div className="text-sm font-semibold text-white">Case Network · ความสัมพันธ์ระหว่างคดี</div>
                <div className="text-[11px] text-gray-500">{data?.nodes.length || 0} คดี · {data?.links.length || 0} connections · คลิกคดีเพื่อเจาะเข้าไป</div>
              </div>
            )}
          </div>

          {/* Entity type filter — only in single-case view */}
          {!isAllCases && (
            <div className="flex items-center gap-1 flex-wrap">
              <button
                onClick={() => setTypeFilter('ALL')}
                className={`text-[10px] px-2 py-1 rounded border ${typeFilter === 'ALL' ? 'bg-dsi-cyan/15 border-dsi-cyan/40 text-dsi-cyan' : 'border-bg-600/60 text-gray-400 hover:border-bg-600'}`}
              >
                ทุกประเภท
              </button>
              {Object.entries(ENTITY_TYPE_META).map(([type, meta]) => {
                const Icon = ICONS[type]
                const active = typeFilter === type
                return (
                  <button
                    key={type}
                    onClick={() => setTypeFilter(active ? 'ALL' : type)}
                    className={`text-[10px] px-1.5 py-1 rounded border flex items-center gap-1 ${active ? 'text-white' : 'border-bg-600/60 text-gray-400 hover:border-bg-600'}`}
                    style={active ? { background: `${meta.color}25`, borderColor: `${meta.color}66` } : {}}
                    title={meta.label}
                  >
                    <Icon className="w-3 h-3" style={{ color: meta.color }} />
                    <span>{meta.label}</span>
                    <span className="text-[9px] font-mono text-gray-500">{typeCounts[type] || 0}</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div ref={containerRef} className="flex-1 relative">
          <div className="absolute top-3 left-3 z-10 flex items-center gap-2 text-[11px] text-gray-400 pointer-events-none">
            {isAllCases
              ? <span>คลิกคดีเพื่อเจาะเข้า entity view · ลาก node เพื่อจัด (จะค้างไว้)</span>
              : <span>คลิก node เพื่อดูรายละเอียด · ลาก · scroll ซูม</span>}
          </div>
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
            <button
              onClick={() => fgRef.current?.zoomToFit(400, 60)}
              className="card px-2 py-1.5 text-[11px] text-gray-400 hover:text-white flex items-center gap-1.5 hover:border-dsi-cyan/50 transition-colors"
              title="Fit ให้เห็นทั้งกราฟ"
            >
              <Maximize2 className="w-3 h-3" />
              Fit
            </button>
            <button
              onClick={resetLayout}
              className="card px-2 py-1.5 text-[11px] text-gray-400 hover:text-white flex items-center gap-1.5 hover:border-dsi-cyan/50 transition-colors"
              title="Reset layout · ปลดล็อกและจัดใหม่"
            >
              <RefreshCw className="w-3 h-3" />
              Reset
            </button>
          </div>

          {/* Legend */}
          <div className="absolute bottom-3 left-3 z-10 card p-2 text-[10px]">
            {isAllCases ? (
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-dsi-cyan" />
                  <span className="text-gray-400">เส้นเต็ม = มี entity ร่วมกัน</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 border-t border-dashed border-dsi-gold" />
                  <span className="text-gray-400">เส้นประ = AI-suggested bridge</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-gray-400">ขนาด = severity + entity count</span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-dsi-cyan ring-2 ring-dsi-cyan/40" />
                  <span className="text-gray-400">ใน case นี้</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-gray-500" />
                  <span className="text-gray-400">neighbor (cross-case)</span>
                </div>
              </div>
            )}
          </div>

          {dims.w > 0 && data && (
            <ForceGraph2D
              ref={fgRef}
              width={dims.w}
              height={dims.h}
              graphData={data}
              backgroundColor="#050a15"
              nodeLabel={(n) => {
                if (n._type === 'case') {
                  return `<div style="padding:6px 10px;background:#0a1224;border:1px solid #18254a;color:white;border-radius:4px;font-size:12px;max-width:240px;">
                    <div style="font-weight:600">${n.case.title}</div>
                    <div style="color:#94a3b8;font-size:10px;margin-top:2px">${n.case.id} · ${n.case.severity} · ${n.entityCount} entities</div>
                    <div style="color:#22d3ee;font-size:10px;margin-top:2px">คลิกเพื่อเจาะเข้าดู entities →</div>
                  </div>`
                }
                return `<div style="padding:4px 8px;background:#0a1224;border:1px solid #18254a;color:white;border-radius:4px;font-size:12px;">${n.label}<br/><span style="color:#94a3b8;font-size:10px">${ENTITY_TYPE_META[n.type].label} · risk ${n.risk}</span></div>`
              }}
              linkColor={(l) => l.suggested ? 'rgba(212,160,23,0.55)' : 'rgba(34,211,238,0.45)'}
              linkWidth={(l) => l.strength * 0.7}
              linkDirectionalParticles={(l) => l.suggested ? 0 : 2}
              linkDirectionalParticleWidth={1.5}
              linkDirectionalParticleColor={() => '#22d3ee'}
              linkLineDash={(l) => l.suggested ? [4, 4] : null}
              onNodeClick={onNodeClick}
              onNodeDragEnd={(node) => {
                node.fx = node.x
                node.fy = node.y
              }}
              onEngineStop={() => {
                // Auto-fit all nodes in view once simulation settles
                fgRef.current?.zoomToFit(400, 60)
              }}
              minZoom={0.1}
              maxZoom={8}
              d3VelocityDecay={0.4}
              cooldownTicks={120}
              warmupTicks={40}
              nodeCanvasObject={(n, ctx, scale) => {
                if (n._type === 'case') {
                  // Case node — circle with category fill + severity ring (double stroke to distinguish)
                  const r = n.val * 1.8
                  // glow halo
                  ctx.beginPath()
                  ctx.arc(n.x, n.y, r + 3, 0, 2 * Math.PI)
                  ctx.fillStyle = n.categoryColor
                  ctx.globalAlpha = 0.12
                  ctx.fill()
                  ctx.globalAlpha = 1
                  // main circle
                  ctx.beginPath()
                  ctx.arc(n.x, n.y, r, 0, 2 * Math.PI)
                  ctx.fillStyle = n.categoryColor
                  ctx.globalAlpha = 0.85
                  ctx.fill()
                  ctx.globalAlpha = 1
                  // severity ring outer
                  ctx.strokeStyle = n.severityColor
                  ctx.lineWidth = 2.2
                  ctx.stroke()
                  // inner white ring to emphasize it's a "case" (different from entities)
                  ctx.beginPath()
                  ctx.arc(n.x, n.y, r - 3, 0, 2 * Math.PI)
                  ctx.strokeStyle = 'rgba(255,255,255,0.35)'
                  ctx.lineWidth = 0.8
                  ctx.stroke()

                  // Label below node (same style as entity)
                  ctx.font = `${scale > 1.2 ? 11 : 10}px "IBM Plex Sans Thai", sans-serif`
                  ctx.fillStyle = '#ffffff'
                  ctx.textAlign = 'center'
                  ctx.textBaseline = 'top'
                  const maxChars = scale > 1.5 ? 28 : 18
                  const lbl = n.label.length > maxChars ? n.label.slice(0, maxChars) + '…' : n.label
                  ctx.fillText(lbl, n.x, n.y + r + 4)
                  if (scale > 1.2) {
                    ctx.font = '9px "JetBrains Mono", monospace'
                    ctx.fillStyle = n.severityColor
                    ctx.fillText(n.id, n.x, n.y + r + 18)
                  }
                  return
                }

                // Entity node — colored disc + lucide icon (ตรงกับ filter)
                const r = n.val * 1.6
                ctx.globalAlpha = n._neighbor ? 0.55 : 1
                ctx.beginPath()
                ctx.arc(n.x, n.y, r, 0, 2 * Math.PI)
                ctx.fillStyle = n.color
                ctx.fill()
                if (n._inCase) { ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2 }
                else if (n.risk > 85) { ctx.strokeStyle = '#e23c3c'; ctx.lineWidth = 2 }
                else { ctx.strokeStyle = '#18254a'; ctx.lineWidth = 0.8 }
                ctx.stroke()
                // Lucide icon overlay — โปร่ง/เต็มตาม opacity ปัจจุบัน
                if (r * scale > 6) {
                  const img = getIconImage(n.type)
                  if (img && img.complete && img.naturalWidth > 0) {
                    const size = r * 1.1
                    ctx.drawImage(img, n.x - size / 2, n.y - size / 2, size, size)
                  }
                }
                ctx.globalAlpha = 1

                if (scale > 1.2) {
                  ctx.font = '10px "IBM Plex Sans Thai", sans-serif'
                  ctx.fillStyle = '#e5e7eb'
                  ctx.textAlign = 'center'
                  ctx.textBaseline = 'top'
                  ctx.fillText(n.label.length > 22 ? n.label.slice(0, 22) + '…' : n.label, n.x, n.y + r + 4)
                }
              }}
              nodePointerAreaPaint={(n, color, ctx) => {
                const r = (n._type === 'case' ? n.val * 1.8 : n.val * 1.6)
                ctx.fillStyle = color
                ctx.beginPath()
                ctx.arc(n.x, n.y, r, 0, 2 * Math.PI)
                ctx.fill()
              }}
            />
          )}
        </div>
      </div>

      {/* RIGHT — Detail */}
      <div className="card p-4 overflow-y-auto">
        {selectedEntity ? (
          <EntityDetail entity={selectedEntity} onClose={() => setSelectedEntity(null)} />
        ) : isAllCases ? (
          <CaseNetworkInsights data={data} cases={cases} />
        ) : (
          <CaseFocusInsights data={data} selectedCase={selectedCase} />
        )}
      </div>
    </div>
  )
}

function EntityDetail({ entity, onClose }) {
  return (
    <div>
      <div className="flex items-start justify-between mb-3">
        <div className="text-[11px] text-gray-500 uppercase tracking-widest">Entity Detail</div>
        <button onClick={onClose} className="text-gray-500 hover:text-white"><X className="w-4 h-4" /></button>
      </div>
      <div className="flex items-center gap-3 mb-3">
        <div className="w-11 h-11 rounded-md flex items-center justify-center" style={{ background: `${entity.color}25`, color: entity.color }}>
          {(() => { const Icon = ICONS[entity.type]; return <Icon className="w-5 h-5" /> })()}
        </div>
        <div>
          <div className="text-sm font-semibold text-white leading-tight">{entity.label}</div>
          <div className="text-[11px] text-gray-400">{ENTITY_TYPE_META[entity.type].label}</div>
        </div>
      </div>

      <div className="space-y-2.5 text-sm">
        <Row label="บทบาท" value={entity.role} />
        <Row label="Risk Score" value={<span className="font-mono font-bold" style={{ color: entity.risk > 85 ? '#e23c3c' : entity.risk > 70 ? '#f59e0b' : '#94a3b8' }}>{entity.risk}/100</span>} />
        <Row label="รายละเอียด" value={entity.meta} />
        <Row label="เชื่อมโยงคดี" value={
          <div className="flex flex-wrap gap-1 mt-0.5">
            {entity.cases.map(c => (
              <Link key={c} to={`/cases/${c}`} className="text-[10px] font-mono text-dsi-cyan bg-dsi-cyan/10 border border-dsi-cyan/30 px-1.5 py-0.5 rounded hover:bg-dsi-cyan/20">{c}</Link>
            ))}
          </div>
        } />
      </div>

      <div className="mt-4 pt-3 border-t border-bg-600/40">
        <div className="text-[11px] text-gray-500 mb-2 flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-dsi-cyan" /> AI Recommended Actions
        </div>
        <div className="space-y-1.5 text-[11px]">
          <div className="p-2 rounded bg-bg-900 border border-bg-600/40 text-gray-300">→ ตรวจสอบการโอนเงินเพิ่มเติมใน 30 วันที่ผ่านมา</div>
          <div className="p-2 rounded bg-bg-900 border border-bg-600/40 text-gray-300">→ ขอ KYC จากธนาคารต้นทาง</div>
          <div className="p-2 rounded bg-bg-900 border border-bg-600/40 text-gray-300">→ เช็ค social media footprint</div>
        </div>
      </div>
    </div>
  )
}

function CaseNetworkInsights({ data, cases }) {
  if (!data) return null
  const { nodes, links } = data

  // Most connected cases
  const linkCount = new Map()
  for (const l of links) {
    linkCount.set(l.source, (linkCount.get(l.source) || 0) + 1)
    linkCount.set(l.target, (linkCount.get(l.target) || 0) + 1)
  }
  const topCases = [...linkCount.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([id, c]) => ({ case: nodes.find(n => n.id === id)?.case, connections: c }))
    .filter(x => x.case)

  const suggestedBridges = links.filter(l => l.suggested)
  const sharedEntityBridges = links.filter(l => l.sharedEntities > 0)
  const isolatedCases = cases.filter(c => !nodes.find(n => n.id === c.id))

  return (
    <div>
      <div className="flex items-center gap-1.5 text-[11px] text-dsi-cyan mb-2">
        <Sparkles className="w-3 h-3" /> AI Insights · Case Network
      </div>

      <div className="space-y-2 text-[11px]">
        <div className="p-2.5 rounded bg-dsi-cyan/5 border border-dsi-cyan/20">
          <div className="text-white font-semibold mb-0.5">สรุป Network</div>
          <div className="text-gray-300 leading-relaxed">
            <span className="text-white font-mono">{nodes.length}</span> คดีในเครือข่าย · เชื่อมกัน{' '}
            <span className="text-white font-mono">{sharedEntityBridges.length}</span> เส้น (ผ่าน entity ร่วม)
            {suggestedBridges.length > 0 && <> · <span className="text-dsi-gold font-mono">{suggestedBridges.length}</span> AI-suggested bridge</>}
          </div>
        </div>

        {topCases.length > 0 && (
          <div>
            <div className="text-gray-400 mb-1.5 px-1">คดีที่เชื่อมโยงมากสุด</div>
            <div className="space-y-1">
              {topCases.map(({ case: c, connections }) => (
                <Link
                  key={c.id}
                  to={`/cases/${c.id}`}
                  className="block p-2 rounded bg-bg-900/40 border border-bg-600/40 hover:border-dsi-cyan/40 transition-colors"
                >
                  <div className="flex items-center gap-1 mb-0.5">
                    <SeverityBadge level={c.severity} size="xs" />
                    <CategoryBadge id={c.category} size="xs" />
                    <span className="ml-auto text-[10px] text-dsi-cyan font-mono">{connections} links</span>
                  </div>
                  <div className="text-[12px] text-white leading-tight">{c.title}</div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {suggestedBridges.length > 0 && (
          <div className="p-2.5 rounded bg-dsi-gold/5 border border-dsi-gold/20">
            <div className="flex items-center gap-1.5 text-dsi-gold font-semibold mb-1">
              <AlertTriangle className="w-3 h-3" /> AI-suggested bridges
            </div>
            <div className="text-gray-300 leading-relaxed mb-1">
              พบ {suggestedBridges.length} คู่คดีที่ AI สงสัยว่าอาจเป็นเครือข่ายเดียวกัน (ไม่มี entity ร่วมโดยตรง แต่มีความเชื่อมโยงทางอ้อม)
            </div>
          </div>
        )}

        {isolatedCases.length > 0 && (
          <div className="p-2.5 rounded bg-bg-900/40 border border-bg-600/40">
            <div className="text-gray-400 mb-0.5">คดีที่ยังไม่เชื่อมโยง ({isolatedCases.length})</div>
            <div className="text-gray-500 text-[10px] leading-relaxed">
              ไม่มี entity หรือเพิ่งเปิดคดีใหม่ · ยังไม่มีข้อมูล graph
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function CaseFocusInsights({ data, selectedCase }) {
  if (!data || !selectedCase) return null
  const inCase = data.nodes.filter(n => n._inCase).length
  const neighbors = data.nodes.filter(n => n._neighbor).length
  const highRisk = data.nodes.filter(n => n.risk > 85).length
  const suggested = data.links.filter(l => l.suggested).length

  return (
    <div className="text-center text-gray-500 text-xs py-10">
      <Network className="w-10 h-10 mx-auto mb-2 opacity-30" />
      <div>คลิก node เพื่อดูรายละเอียด</div>
      <div className="mt-2 text-[10px] leading-relaxed">
        ขนาด node = risk score<br/>
        ขอบแดง = risk สูง · ขอบฟ้า = อยู่ใน case ที่เลือก<br/>
        เส้นประทอง = AI-suggested cross-case link
      </div>

      <div className="mt-4 pt-3 border-t border-bg-600/40 text-left">
        <div className="flex items-center gap-1.5 text-[11px] text-dsi-cyan mb-2">
          <Sparkles className="w-3 h-3" /> AI Insights สำหรับคดีนี้
        </div>
        <div className="space-y-2 text-[11px] text-gray-300 leading-relaxed">
          <div className="p-2 rounded bg-dsi-cyan/5 border border-dsi-cyan/20">
            Case นี้มี <span className="text-white font-semibold">{inCase}</span> entities หลัก + <span className="text-white font-semibold">{neighbors}</span> neighbor (เชื่อมข้าม case)
          </div>
          {highRisk > 0 && (
            <div className="p-2 rounded bg-dsi-red/5 border border-dsi-red/20">
              ⚠️ พบ entity risk สูง (&gt;85) · <span className="text-white font-semibold">{highRisk}</span> ราย — ควรเร่ง verify
            </div>
          )}
          {suggested > 0 && (
            <div className="p-2 rounded bg-dsi-gold/5 border border-dsi-gold/20">
              🔗 AI เสนอ cross-case link · <span className="text-white font-semibold">{suggested}</span> เส้น (เส้นประ)
            </div>
          )}
          <Link to={`/cases/${selectedCase.id}`} className="flex items-center justify-center gap-1 text-dsi-cyan hover:underline pt-1">
            ไปหน้า case detail <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div>
      <div className="text-[11px] text-gray-500">{label}</div>
      <div className="text-gray-200">{value}</div>
    </div>
  )
}
