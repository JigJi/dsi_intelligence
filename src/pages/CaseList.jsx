import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase, Filter, Search, Calendar, MapPin, User, Coins, Users as UsersIcon,
  ChevronRight, Plus, LayoutGrid, Table as TableIcon, MoreVertical, Edit, Trash2,
  Download, Upload, Sparkles, RefreshCw, FileClock,
} from 'lucide-react'
import { CATEGORY_LIST, CASE_STATUS } from '../data/categories'
import { CategoryBadge, SeverityBadge, StatusBadge } from '../components/common/Badges'
import CaseFormModal from '../components/case/CaseFormModal'
import { useCases } from '../context/CasesContext'

export default function CaseList() {
  const { cases, deleteCase, resetToSeed } = useCases()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('ALL')
  const [status, setStatus] = useState('ALL')
  const [view, setView] = useState('grid') // 'grid' | 'table'
  const [formOpen, setFormOpen] = useState(false)
  const [editCase, setEditCase] = useState(null)
  const [menuOpenId, setMenuOpenId] = useState(null)

  const filtered = useMemo(() => {
    return cases.filter(c => {
      if (cat !== 'ALL' && c.category !== cat) return false
      if (status !== 'ALL' && c.status !== status) return false
      if (q && !(`${c.title} ${c.id} ${c.location} ${c.leadOfficer}`.toLowerCase().includes(q.toLowerCase()))) return false
      return true
    })
  }, [cases, q, cat, status])

  const stats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10)
    return {
      total: cases.length,
      critical: cases.filter(c => c.severity === 'CRITICAL').length,
      newToday: cases.filter(c => c.openedAt === today).length,
      userCreated: cases.filter(c => c._userCreated).length,
      closed: cases.filter(c => c.status === 'CLOSED').length,
    }
  }, [cases])

  const openAdd = () => { setEditCase(null); setFormOpen(true) }
  const openEdit = (c) => { setEditCase(c); setFormOpen(true); setMenuOpenId(null) }
  const closeForm = () => { setFormOpen(false); setEditCase(null) }
  const handleDelete = (c) => {
    if (window.confirm(`ยืนยันลบคดี ${c.id}?\n${c.title}`)) deleteCase(c.id)
    setMenuOpenId(null)
  }

  return (
    <div className="p-6 space-y-4" onClick={() => setMenuOpenId(null)}>
      {/* Header — management hub */}
      <div className="card p-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Briefcase className="w-5 h-5 text-dsi-cyan" />
              <h1 className="text-lg font-semibold text-white">Case Management</h1>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-dsi-cyan/15 border border-dsi-cyan/30 text-dsi-cyan font-mono">CRUD</span>
            </div>
            <p className="text-[12px] text-gray-400">ศูนย์จัดการข้อมูลการข่าว · เปิดคดี · แก้ไข · ติดตามสถานะ · ลบ · ข้อมูลเก็บในอุปกรณ์นี้ (localStorage)</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={openAdd}
              className="px-3.5 py-2 rounded-md bg-dsi-cyan text-bg-900 font-semibold text-sm hover:bg-dsi-cyan/90 flex items-center gap-1.5 shadow-glow"
            >
              <Plus className="w-4 h-4" />
              เปิดคดีใหม่
            </button>
            <button
              className="btn btn-ghost flex items-center gap-1.5"
              title="Import CSV (mockup)"
            >
              <Upload className="w-3.5 h-3.5" /> Import
            </button>
            <button
              className="btn btn-ghost flex items-center gap-1.5"
              title="Export CSV (mockup)"
            >
              <Download className="w-3.5 h-3.5" /> Export
            </button>
            <button
              onClick={() => { if (window.confirm('รีเซ็ตข้อมูลกลับเป็นค่าตัวอย่าง? (ลบที่สร้างเพิ่มทิ้ง)')) resetToSeed() }}
              className="btn btn-ghost flex items-center gap-1.5 text-red-400 hover:bg-red-500/10"
              title="Reset to seed data"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-4 pt-4 border-t border-bg-600/40">
          <MiniStat label="คดีทั้งหมด" value={stats.total} icon={Briefcase} />
          <MiniStat label="วิกฤต" value={stats.critical} accent="text-dsi-red" />
          <MiniStat label="เปิดใหม่วันนี้" value={stats.newToday} accent="text-dsi-green" />
          <MiniStat label="สร้างผ่านระบบ" value={stats.userCreated} accent="text-dsi-cyan" hint="user-created" />
          <MiniStat label="ปิดแล้ว" value={stats.closed} accent="text-gray-400" />
        </div>
      </div>

      {/* Filters */}
      <div className="card p-3 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="ค้นหารหัสคดี / ชื่อ / ผู้รับผิดชอบ..."
            className="w-full pl-9 pr-3 py-2 bg-bg-900 border border-bg-600/60 rounded-md text-sm text-gray-200 placeholder:text-gray-600 focus:border-dsi-cyan/50 focus:outline-none"
          />
        </div>
        <Filter className="w-4 h-4 text-gray-500 ml-2" />
        <button onClick={() => setCat('ALL')} className={`btn ${cat === 'ALL' ? 'btn-primary' : 'btn-ghost'}`}>ทุกหมวด</button>
        {CATEGORY_LIST.map(c => (
          <button key={c.id} onClick={() => setCat(c.id)} className={`btn ${cat === c.id ? 'btn-primary' : 'btn-ghost'}`}>{c.short}</button>
        ))}
        <div className="ml-2 pl-2 border-l border-bg-600/60 flex items-center gap-1">
          <button onClick={() => setStatus('ALL')} className={`btn text-[11px] ${status === 'ALL' ? 'btn-primary' : 'btn-ghost'}`}>ทุกสถานะ</button>
          {Object.keys(CASE_STATUS).map(s => (
            <button key={s} onClick={() => setStatus(s)} className={`btn text-[11px] ${status === s ? 'btn-primary' : 'btn-ghost'}`}>{CASE_STATUS[s].label}</button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-1 pl-2 border-l border-bg-600/60">
          <button
            onClick={() => setView('grid')}
            className={`p-1.5 rounded ${view === 'grid' ? 'bg-dsi-cyan/20 text-dsi-cyan' : 'text-gray-500 hover:text-gray-300'}`}
            title="Card view"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setView('table')}
            className={`p-1.5 rounded ${view === 'table' ? 'bg-dsi-cyan/20 text-dsi-cyan' : 'text-gray-500 hover:text-gray-300'}`}
            title="Table view"
          >
            <TableIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="text-xs text-gray-500 px-1">
        พบ <span className="text-white font-mono">{filtered.length}</span> / {cases.length} คดี
      </div>

      {/* Content */}
      {view === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map(c => (
            <CaseCard
              key={c.id}
              c={c}
              menuOpen={menuOpenId === c.id}
              onMenuToggle={(e) => { e.preventDefault(); e.stopPropagation(); setMenuOpenId(menuOpenId === c.id ? null : c.id) }}
              onEdit={() => openEdit(c)}
              onDelete={() => handleDelete(c)}
            />
          ))}
        </div>
      ) : (
        <CaseTable cases={filtered} onEdit={openEdit} onDelete={handleDelete} />
      )}

      {filtered.length === 0 && (
        <div className="card p-12 text-center">
          <Briefcase className="w-10 h-10 mx-auto text-gray-600 mb-2" />
          <div className="text-gray-400 text-sm mb-1">ไม่พบคดีที่ตรงกับ filter</div>
          <button onClick={openAdd} className="text-[12px] text-dsi-cyan hover:underline mt-2 inline-flex items-center gap-1">
            <Plus className="w-3 h-3" /> เปิดคดีใหม่
          </button>
        </div>
      )}

      <CaseFormModal open={formOpen} onClose={closeForm} editCase={editCase} />
    </div>
  )
}

function MiniStat({ label, value, accent = 'text-white', icon: Icon, hint }) {
  return (
    <div className="p-2 rounded-md bg-bg-900/40 border border-bg-600/40">
      <div className="flex items-center gap-1.5 text-[10px] text-gray-400 mb-0.5">
        {Icon && <Icon className="w-3 h-3" />}
        {label}
        {hint && <span className="text-gray-600">({hint})</span>}
      </div>
      <div className={`text-xl font-bold font-mono ${accent}`}>{value.toLocaleString('th-TH')}</div>
    </div>
  )
}

function CaseCard({ c, menuOpen, onMenuToggle, onEdit, onDelete }) {
  return (
    <div className="card card-hover p-4 relative">
      {c._userCreated && (
        <div className="absolute top-2 right-12 text-[9px] text-dsi-cyan bg-dsi-cyan/10 border border-dsi-cyan/30 px-1.5 py-0.5 rounded font-mono">
          USER-CREATED
        </div>
      )}

      {/* Context menu */}
      <button
        onClick={onMenuToggle}
        className="absolute top-2 right-2 p-1 rounded hover:bg-bg-700 text-gray-500 hover:text-white"
      >
        <MoreVertical className="w-4 h-4" />
      </button>
      {menuOpen && (
        <div className="absolute top-8 right-2 z-10 w-40 card bg-bg-800 py-1 shadow-xl" onClick={e => e.stopPropagation()}>
          <Link to={`/cases/${c.id}`} className="flex items-center gap-2 px-3 py-1.5 text-xs text-gray-300 hover:bg-bg-700">
            <FileClock className="w-3.5 h-3.5" /> ดูรายละเอียด
          </Link>
          <button onClick={onEdit} className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-300 hover:bg-bg-700">
            <Edit className="w-3.5 h-3.5" /> แก้ไข
          </button>
          <button onClick={onEdit} className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-300 hover:bg-bg-700">
            <Sparkles className="w-3.5 h-3.5" /> ขอ AI วิเคราะห์
          </button>
          <div className="border-t border-bg-600/40 my-1" />
          <button onClick={onDelete} className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10">
            <Trash2 className="w-3.5 h-3.5" /> ลบคดี
          </button>
        </div>
      )}

      <Link to={`/cases/${c.id}`} className="block">
        <div className="flex items-center gap-1.5 mb-2 flex-wrap pr-12">
          <SeverityBadge level={c.severity} size="xs" />
          <StatusBadge status={c.status} />
          <CategoryBadge id={c.category} size="xs" />
        </div>

        <div className="text-[15px] font-semibold text-white leading-tight mb-2">{c.title}</div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-gray-400">
          <div className="flex items-center gap-1.5"><Briefcase className="w-3 h-3" /><span className="font-mono text-dsi-cyan">{c.id}</span></div>
          <div className="flex items-center gap-1.5"><Calendar className="w-3 h-3" /><span>{c.openedAt}</span></div>
          <div className="flex items-center gap-1.5"><MapPin className="w-3 h-3" /><span className="truncate">{c.location}</span></div>
          <div className="flex items-center gap-1.5"><User className="w-3 h-3" /><span className="truncate">{c.leadOfficer}</span></div>
          {c.damageValue > 0 && (
            <div className="flex items-center gap-1.5 text-dsi-gold"><Coins className="w-3 h-3" /><span>฿{c.damageValue.toLocaleString()} ล.</span></div>
          )}
          {c.victims > 0 && (
            <div className="flex items-center gap-1.5"><UsersIcon className="w-3 h-3" /><span>{c.victims.toLocaleString()} เหยื่อ</span></div>
          )}
        </div>

        {c.tags && c.tags.length > 0 && (
          <div className="mt-2 pt-2 border-t border-bg-600/40 flex flex-wrap gap-1">
            {c.tags.map(t => (
              <span key={t} className="text-[10px] text-gray-500 bg-bg-900 px-1.5 py-0.5 rounded border border-bg-600/40">#{t}</span>
            ))}
          </div>
        )}
      </Link>
    </div>
  )
}

function CaseTable({ cases, onEdit, onDelete }) {
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-bg-900/60 text-[11px] text-gray-400 uppercase tracking-widest">
            <tr>
              <th className="px-3 py-2.5 text-left">รหัส</th>
              <th className="px-3 py-2.5 text-left">ชื่อคดี</th>
              <th className="px-3 py-2.5 text-left">หมวด</th>
              <th className="px-3 py-2.5 text-left">ความรุนแรง</th>
              <th className="px-3 py-2.5 text-left">สถานะ</th>
              <th className="px-3 py-2.5 text-left">จังหวัด</th>
              <th className="px-3 py-2.5 text-right">ค่าเสียหาย (ลบ.)</th>
              <th className="px-3 py-2.5 text-left">เปิดเมื่อ</th>
              <th className="px-3 py-2.5 text-right w-20">Actions</th>
            </tr>
          </thead>
          <tbody>
            {cases.map((c, i) => (
              <tr key={c.id} className={`border-t border-bg-600/40 hover:bg-bg-700/40 ${i % 2 === 0 ? 'bg-bg-900/20' : ''}`}>
                <td className="px-3 py-2.5">
                  <Link to={`/cases/${c.id}`} className="font-mono text-dsi-cyan hover:underline text-xs">{c.id}</Link>
                  {c._userCreated && <span className="ml-1 text-[9px] text-dsi-cyan/70">●</span>}
                </td>
                <td className="px-3 py-2.5 text-white max-w-xs truncate">{c.title}</td>
                <td className="px-3 py-2.5"><CategoryBadge id={c.category} size="xs" /></td>
                <td className="px-3 py-2.5"><SeverityBadge level={c.severity} size="xs" /></td>
                <td className="px-3 py-2.5"><StatusBadge status={c.status} /></td>
                <td className="px-3 py-2.5 text-gray-400 text-xs">{c.province}</td>
                <td className="px-3 py-2.5 text-right font-mono text-xs text-dsi-gold">{c.damageValue > 0 ? c.damageValue.toLocaleString() : '-'}</td>
                <td className="px-3 py-2.5 text-gray-400 font-mono text-xs">{c.openedAt}</td>
                <td className="px-3 py-2.5 text-right">
                  <div className="flex items-center gap-1 justify-end">
                    <button onClick={() => onEdit(c)} className="p-1 rounded hover:bg-bg-700 text-gray-400 hover:text-dsi-cyan" title="แก้ไข">
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => onDelete(c)} className="p-1 rounded hover:bg-bg-700 text-gray-400 hover:text-red-400" title="ลบ">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
