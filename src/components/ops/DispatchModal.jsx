import { useState, useEffect, useMemo } from 'react'
import { X, Send, Search, Check } from 'lucide-react'
import { UNITS, UNIT_STATUS, UNIT_TYPE } from '../../data/units'
import { DISPATCH_KIND, PRECEDENCE } from '../../data/dissemination'
import { CATEGORIES } from '../../data/categories'

// modal "สั่งการ/กระจายข่าว" — ใช้ร่วมทั้ง War Room และหน้า Dissemination
export default function DispatchModal({ open, onClose, intel, onConfirm }) {
  const [kind, setKind] = useState('TASKING')
  const [precedence, setPrecedence] = useState('IMMEDIATE')
  const [selected, setSelected] = useState([])
  const [note, setNote] = useState('')
  const [q, setQ] = useState('')

  useEffect(() => {
    if (open && intel) {
      setSelected(intel.recommendedUnits || [])
      setNote('')
      setQ('')
      setKind('TASKING')
      setPrecedence(intel.severity === 'CRITICAL' ? 'FLASH' : 'IMMEDIATE')
    }
  }, [open, intel])

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return UNITS.filter(u => {
      if (!term) return true
      return (u.name + u.code + u.province).toLowerCase().includes(term)
    })
  }, [q])

  if (!open || !intel) return null

  const toggle = (id) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  const cat = CATEGORIES[intel.category]

  const confirm = () => {
    if (selected.length === 0) return
    onConfirm(selected, { kind, precedence, note })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div className="card w-full max-w-3xl max-h-[90vh] flex flex-col bg-bg-800" onClick={e => e.stopPropagation()}>
        {/* header */}
        <div className="px-5 py-3.5 border-b border-bg-600/60 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Send className="w-4 h-4 text-dsi-cyan" />
              <div className="text-sm font-semibold text-white">กระจายข่าว / สั่งการไปยังหน่วย</div>
            </div>
            <div className="text-[13px] text-gray-300 truncate">{intel.title}</div>
            <div className="flex items-center gap-2 mt-1 text-[10px]">
              {cat && <span className={`label-chip ${cat.bg} ${cat.text} border ${cat.border}`}>{cat.short}</span>}
              <span className="text-gray-500 font-mono">{intel.id}</span>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white shrink-0"><X className="w-5 h-5" /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* summary */}
          <div className="text-[12px] text-gray-400 leading-relaxed bg-bg-900/50 rounded-md p-3 border border-bg-600/40">
            {intel.summary}
          </div>

          {/* kind + precedence */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-[11px] text-gray-400 uppercase tracking-widest mb-1.5">ประเภท</div>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(DISPATCH_KIND).map(([k, v]) => (
                  <button key={k} onClick={() => setKind(k)}
                    className={`btn text-[11px] ${kind === k ? 'btn-primary' : 'btn-ghost border border-bg-600/60'}`}
                    title={v.desc}>{v.label}</button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-gray-400 uppercase tracking-widest mb-1.5">ความเร่งด่วน</div>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(PRECEDENCE).map(([k, v]) => (
                  <button key={k} onClick={() => setPrecedence(k)}
                    className={`label-chip text-[11px] px-2 py-1 border transition-all ${
                      precedence === k ? `${v.bg} ${v.text} font-semibold` : 'border-bg-600/60 text-gray-400'}`}
                    style={precedence === k ? { borderColor: v.color } : {}}
                    title={v.sla}>
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: v.color }} />{v.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* unit picker */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <div className="text-[11px] text-gray-400 uppercase tracking-widest">เลือกหน่วยปลายทาง · {selected.length} หน่วย</div>
              <div className="relative">
                <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-gray-500" />
                <input value={q} onChange={e => setQ(e.target.value)} placeholder="ค้นหาหน่วย"
                  className="pl-7 pr-2 py-1 text-[11px] bg-bg-900 border border-bg-600/60 rounded text-gray-200 focus:border-dsi-cyan/50 focus:outline-none w-44" />
              </div>
            </div>
            <div className="border border-bg-600/50 rounded-md divide-y divide-bg-600/30 max-h-60 overflow-y-auto">
              {filtered.map(u => {
                const on = selected.includes(u.id)
                const st = UNIT_STATUS[u.status]
                const rec = intel.recommendedUnits?.includes(u.id)
                return (
                  <button key={u.id} onClick={() => toggle(u.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors ${on ? 'bg-dsi-cyan/10' : 'hover:bg-bg-700/50'}`}>
                    <span className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${on ? 'bg-dsi-cyan/30 border-dsi-cyan' : 'border-bg-600'}`}>
                      {on && <Check className="w-3 h-3 text-dsi-cyan" />}
                    </span>
                    <span className="text-[11px] shrink-0" style={{ color: st.color }}>{UNIT_TYPE[u.type].icon}</span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[12px] text-gray-200 truncate">{u.name}</div>
                      <div className="text-[10px] text-gray-500">{u.code} · {u.province}</div>
                    </div>
                    {rec && <span className="text-[9px] text-dsi-gold border border-dsi-gold/40 rounded px-1.5 py-0.5 shrink-0">AI แนะนำ</span>}
                    <span className="text-[10px] shrink-0" style={{ color: st.color }}>{st.short}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* note */}
          <div>
            <div className="text-[11px] text-gray-400 uppercase tracking-widest mb-1.5">คำสั่ง / รายละเอียด</div>
            <textarea value={note} onChange={e => setNote(e.target.value)} rows={2}
              placeholder="ระบุภารกิจ / สิ่งที่ต้องการให้หน่วยดำเนินการ"
              className="w-full px-3 py-2 text-[12px] bg-bg-900 border border-bg-600/60 rounded-md text-gray-200 focus:border-dsi-cyan/50 focus:outline-none resize-none" />
          </div>
        </div>

        {/* footer */}
        <div className="px-5 py-3 border-t border-bg-600/60 flex items-center justify-between shrink-0">
          <div className="text-[11px] text-gray-500">
            จะส่งไปยัง <span className="text-dsi-cyan font-mono font-semibold">{selected.length}</span> หน่วย · {PRECEDENCE[precedence].sla}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="btn btn-ghost text-xs">ยกเลิก</button>
            <button onClick={confirm} disabled={selected.length === 0}
              className="btn btn-primary text-xs flex items-center gap-1.5 disabled:opacity-40">
              <Send className="w-3.5 h-3.5" /> ส่งคำสั่ง
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
