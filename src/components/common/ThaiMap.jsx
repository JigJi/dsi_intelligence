import { MapContainer, GeoJSON, CircleMarker, Tooltip, useMap } from 'react-leaflet'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CASES_BY_PROVINCE, CATEGORY_BREAKDOWN } from '../../data/provinceCases'
import { CATEGORIES } from '../../data/categories'

// Dark command-center heat palette (navy → cyan → amber → red)
const HEAT = [
  '#17294d', // 0 cases — readable against bg (#050a15)
  '#1a3a6c', // 1-2
  '#1d5e8e', // 3-6
  '#2891c1', // 7-14
  '#22d3ee', // 15-29
  '#f59e0b', // 30-59
  '#e23c3c', // 60+
]

const INACTIVE_STROKE = '#2a4772' // ชัดกว่าเดิม · ทำให้เห็นขอบจังหวัด 0 เคส
const ACTIVE_STROKE   = '#22d3ee'
const SELECTED_STROKE = '#f59e0b'

function heatColor(n) {
  if (!n) return HEAT[0]
  if (n < 3) return HEAT[1]
  if (n < 7) return HEAT[2]
  if (n < 15) return HEAT[3]
  if (n < 30) return HEAT[4]
  if (n < 60) return HEAT[5]
  return HEAT[6]
}

function tooltipHtml(nameTh, n, breakdown) {
  if (!n) {
    return `<div style="text-align:center;padding:2px 4px">
      <div style="font-weight:700;font-size:13px;color:#e5e7eb">${nameTh}</div>
      <div style="font-size:11px;color:#64748b">ไม่มีคดี active</div>
    </div>`
  }
  let breakdownHtml = ''
  if (breakdown) {
    const rows = Object.entries(breakdown)
      .filter(([, v]) => v > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => {
        const c = CATEGORIES[k]
        return `<div style="display:flex;align-items:center;gap:6px;font-size:11px">
          <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${c.color}"></span>
          <span style="color:#94a3b8">${c.short}</span>
          <span style="margin-left:auto;color:#e5e7eb;font-weight:600">${v}</span>
        </div>`
      }).join('')
    breakdownHtml = `<div style="margin-top:6px;padding-top:6px;border-top:1px solid #1e293b;display:flex;flex-direction:column;gap:2px;min-width:140px">${rows}</div>`
  }
  return `<div style="padding:2px 4px">
    <div style="font-weight:700;font-size:13px;color:#e5e7eb;text-align:center">${nameTh}</div>
    <div style="font-size:11px;color:#22d3ee;text-align:center;margin-top:2px">
      <span style="font-size:16px;font-weight:700;font-family:'JetBrains Mono',monospace">${n}</span>
      <span style="color:#94a3b8"> คดี active</span>
    </div>
    ${breakdownHtml}
  </div>`
}

// Bounds ที่รัดแน่นกับขอบประเทศไทยจริง · ไม่เผื่อเกาะห่างหรือ outlier
const THAILAND_BOUNDS = [[5.6, 97.3], [20.5, 105.7]]

function computePadding(leftPad, rightPad) {
  return {
    paddingTopLeft: [leftPad, 4],
    paddingBottomRight: [rightPad, 4],
  }
}

function FitBounds({ geojson, leftPad, rightPad }) {
  const map = useMap()
  useEffect(() => {
    if (!geojson) return
    const t = setTimeout(() => {
      map.invalidateSize()
      map.fitBounds(THAILAND_BOUNDS, computePadding(leftPad, rightPad))
    }, 80)
    return () => clearTimeout(t)
  }, [geojson, map, leftPad, rightPad])
  return null
}

function AutoFitOnResize({ geojson, leftPad, rightPad }) {
  const map = useMap()
  useEffect(() => {
    if (!geojson) return
    const container = map.getContainer()
    let raf = 0
    const onResize = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        map.invalidateSize()
        map.fitBounds(THAILAND_BOUNDS, computePadding(leftPad, rightPad))
      })
    }
    const ro = new ResizeObserver(onResize)
    ro.observe(container)
    return () => { ro.disconnect(); cancelAnimationFrame(raf) }
  }, [geojson, map, leftPad, rightPad])
  return null
}

function MapControls({ geojson, leftPad, rightPad }) {
  const map = useMap()
  const padRef = useRef({ leftPad, rightPad })
  useEffect(() => { padRef.current = { leftPad, rightPad } }, [leftPad, rightPad])

  useEffect(() => {
    const L = window.L
    const Control = L.Control.extend({
      onAdd() {
        const container = L.DomUtil.create('div', 'leaflet-bar leaflet-control map-controls-row')
        const makeBtn = (title, svg, onClick) => {
          const a = L.DomUtil.create('a', '', container)
          a.href = '#'
          a.title = title
          a.setAttribute('role', 'button')
          a.innerHTML = svg
          L.DomEvent.on(a, 'click', e => {
            L.DomEvent.preventDefault(e)
            L.DomEvent.stopPropagation(e)
            onClick()
          })
        }
        const svgMinus = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 12h14"/></svg>'
        const svgPlus  = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>'
        const svgFit   = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V4a1 1 0 0 1 1-1h3"/><path d="M21 7V4a1 1 0 0 0-1-1h-3"/><path d="M3 17v3a1 1 0 0 0 1 1h3"/><path d="M21 17v3a1 1 0 0 1-1 1h-3"/></svg>'
        makeBtn('ซูมออก', svgMinus, () => map.zoomOut())
        makeBtn('ซูมเข้า', svgPlus, () => map.zoomIn())
        makeBtn('พอดีหน้าจอ', svgFit, () => {
          if (!geojson) return
          const layer = L.geoJSON(geojson)
          const { leftPad, rightPad } = padRef.current
          map.fitBounds(layer.getBounds(), computePadding(leftPad, rightPad))
        })
        L.DomEvent.disableClickPropagation(container)
        return container
      },
    })
    const ctrl = new Control({ position: 'bottomleft' })
    ctrl.addTo(map)
    return () => ctrl.remove()
  }, [geojson, map])
  return null
}

function ResizeWatcher({ leftPad, rightPad }) {
  const map = useMap()
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 300)
    return () => clearTimeout(t)
  }, [leftPad, rightPad, map])
  return null
}

// ── Overlay: หมุดหน่วยปฏิบัติการ + จุดเหตุการณ์ (War Room) ──
function NodesLayer({ nodes, incidents, onNodeClick, activeNodeId }) {
  return (
    <>
      {/* incident pulses (วาดก่อนเพื่ออยู่ใต้หมุดหน่วย) */}
      {incidents.map(inc => (
        <CircleMarker
          key={inc.id}
          center={[inc.lat, inc.lng]}
          radius={14}
          className="incident-pulse"
          pathOptions={{
            color: inc.severity === 'CRITICAL' ? '#e23c3c' : '#f59e0b',
            weight: 1.5,
            fillColor: inc.severity === 'CRITICAL' ? '#e23c3c' : '#f59e0b',
            fillOpacity: 0.12,
          }}
        />
      ))}

      {/* unit nodes */}
      {nodes.map(n => {
        const active = activeNodeId === n.id
        const isHub = n.type === 'HQ'
        const r = isHub ? 9 : n.type === 'EXTERNAL' ? 5 : n.type === 'STATION' ? 5.5 : 7
        return (
          <CircleMarker
            key={n.id}
            center={[n.lat, n.lng]}
            radius={active ? r + 3 : r}
            eventHandlers={{ click: () => onNodeClick?.(n.id) }}
            pathOptions={{
              color: active ? '#ffffff' : n.color,
              weight: active ? 2.5 : isHub ? 2 : 1.4,
              fillColor: n.color,
              fillOpacity: n.type === 'EXTERNAL' ? 0.35 : 0.85,
            }}
          >
            <Tooltip direction="top" className="province-label" offset={[0, -4]}>
              <div style={{ padding: '2px 4px', maxWidth: 230 }}>
                <div style={{ fontWeight: 700, fontSize: 12, color: '#e5e7eb' }}>{n.name}</div>
                <div style={{ fontSize: 11, color: n.color, marginTop: 2 }}>
                  {n.statusLabel}{n.province ? ` · ${n.province}` : ''}
                </div>
                {n.note && <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 3 }}>{n.note}</div>}
              </div>
            </Tooltip>
          </CircleMarker>
        )
      })}
    </>
  )
}

export default function ThaiMap({
  leftPad = 24,
  rightPad = 24,
  selectedId = null,
  highlightedId = null,
  onSelect,
  counts = CASES_BY_PROVINCE,
  showLegend = true,
  interactive = true,
  showHeat = true,
  nodes = [],
  incidents = [],
  onNodeClick,
  activeNodeId = null,
}) {
  const [geojson, setGeojson] = useState(null)
  const geoRef = useRef(null)
  const countsRef = useRef(counts)
  const selectedRef = useRef(selectedId)
  const onSelectRef = useRef(onSelect)
  const styleFnRef = useRef(null)

  useEffect(() => { countsRef.current = counts }, [counts])
  useEffect(() => { selectedRef.current = selectedId }, [selectedId])
  useEffect(() => { onSelectRef.current = onSelect }, [onSelect])

  useEffect(() => {
    fetch('/data/thailand.geojson')
      .then(r => r.json())
      .then(setGeojson)
      .catch(err => console.error('Failed to load geojson', err))
  }, [])

  const styleFn = useMemo(() => (feature) => {
    const { id } = feature.properties
    const n = counts[id] || 0
    const selected = selectedId === id
    const highlighted = highlightedId === id
    return {
      fillColor: showHeat ? heatColor(n) : '#0e1d33',
      fillOpacity: showHeat ? (selected ? 0.95 : highlighted ? 0.98 : (n ? 0.85 : 0.9)) : (selected || highlighted ? 0.6 : 0.55),
      color: selected ? SELECTED_STROKE : highlighted ? '#ffffff' : (n ? ACTIVE_STROKE : INACTIVE_STROKE),
      weight: selected ? 2.5 : highlighted ? 2.2 : (n ? 0.6 : 0.7),
      opacity: selected ? 1 : highlighted ? 1 : (n ? 0.85 : 0.95),
    }
  }, [counts, selectedId, highlightedId, showHeat])

  useEffect(() => {
    styleFnRef.current = styleFn
    const g = geoRef.current
    if (!g) return
    g.setStyle(styleFn)
    g.eachLayer(layer => {
      const f = layer.feature
      if (!f) return
      const { id, name_th } = f.properties
      const n = counts[id] || 0
      const html = tooltipHtml(name_th, n, CATEGORY_BREAKDOWN[id])
      const tip = layer.getTooltip()
      if (tip) tip.setContent(html)
      else layer.bindTooltip(html, { direction: 'top', className: 'province-label', sticky: true })
      if (id === highlightedId || id === selectedId) layer.bringToFront()
    })
  }, [counts, selectedId, highlightedId, styleFn])

  const onEachFeature = (feature, layer) => {
    const { id, name_th } = feature.properties
    layer.bindTooltip(
      tooltipHtml(name_th, countsRef.current[id] || 0, CATEGORY_BREAKDOWN[id]),
      { direction: 'top', className: 'province-label', sticky: true }
    )
    if (!interactive) return
    layer.on({
      mouseover: e => {
        const sel = selectedRef.current === id
        e.target.setStyle({ fillOpacity: 0.98, weight: sel ? 3 : 1.6, color: ACTIVE_STROKE })
        e.target.bringToFront()
      },
      mouseout: e => {
        const fn = styleFnRef.current
        if (fn) e.target.setStyle(fn(e.target.feature))
      },
      click: () => onSelectRef.current?.(id),
    })
  }

  return (
    <div className="relative w-full h-full">
      <MapContainer
        center={[13.5, 101]}
        zoom={6}
        minZoom={5}
        maxZoom={12}
        zoomSnap={0}
        zoomDelta={0.5}
        wheelPxPerZoomLevel={90}
        zoomControl={false}
        attributionControl={false}
        className="absolute inset-0 w-full h-full"
      >
        <MapControls geojson={geojson} leftPad={leftPad} rightPad={rightPad} />
        <ResizeWatcher leftPad={leftPad} rightPad={rightPad} />
        {geojson && (
          <>
            <GeoJSON
              ref={geoRef}
              data={geojson}
              style={styleFn}
              onEachFeature={onEachFeature}
            />
            <FitBounds geojson={geojson} leftPad={leftPad} rightPad={rightPad} />
            <AutoFitOnResize geojson={geojson} leftPad={leftPad} rightPad={rightPad} />
            {(nodes.length > 0 || incidents.length > 0) && (
              <NodesLayer
                nodes={nodes}
                incidents={incidents}
                onNodeClick={onNodeClick}
                activeNodeId={activeNodeId}
              />
            )}
          </>
        )}
      </MapContainer>

      {showLegend && (
        <div className="absolute bottom-3 right-3 z-[400] card p-2.5 text-[10px] pointer-events-none">
          <div className="text-gray-400 mb-1.5 uppercase tracking-wider">Case Density</div>
          <div className="flex items-center gap-1">
            {HEAT.map((c, i) => (
              <div key={i} className="flex flex-col items-center gap-0.5">
                <div className="w-5 h-3" style={{ background: c, border: '1px solid #1e3a5f' }} />
                <div className="text-gray-500 font-mono text-[9px]">
                  {['0', '1-2', '3-6', '7-14', '15-29', '30-59', '60+'][i]}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
