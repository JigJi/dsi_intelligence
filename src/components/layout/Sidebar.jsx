import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Radio, Briefcase, Network, MessageSquare, LogOut, ShieldAlert, Send, Building2, Bell, BarChart3 } from 'lucide-react'
import { useApp } from '../../context/AppContext'

const NAV = [
  { to: '/command',       label: 'Command Center',    icon: LayoutDashboard, short: 'ภาพรวม · แผนที่' },
  { to: '/warroom',       label: 'War Room',          icon: ShieldAlert,     short: 'ศูนย์บัญชาการ · สั่งการสด', accent: true },
  { to: '/dissemination', label: 'กระจายข่าว',         icon: Send,            short: 'ส่งข่าว/สั่งการ → หน่วย' },
  { to: '/alerts',        label: 'แจ้งเตือน & Todo',   icon: Bell,            short: 'งานเข้า → มอบหมาย จนท.' },
  { to: '/units',         label: 'หน่วยปฏิบัติการ',     icon: Building2,       short: 'เครือข่ายหน่วย DSI' },
  { to: '/officers',      label: 'KPI เจ้าหน้าที่',     icon: BarChart3,       short: 'ผลงานรายบุคคล' },
  { to: '/cases',         label: 'Case Intelligence', icon: Briefcase,       short: 'คดีพิเศษ' },
  { to: '/osint',         label: 'Cyber Agent',       icon: Radio,           short: 'AI · สัญญาณข่าวสายเปิด' },
  { to: '/graph',         label: 'Entity Graph',      icon: Network,         short: 'เครือข่ายเชื่อมโยง' },
  { to: '/chat',          label: 'AI Agent',          icon: MessageSquare,   short: 'ผู้ช่วย AI · ถาม/วิเคราะห์/สรุป' },
]

export default function Sidebar() {
  const { user, logout } = useApp()

  return (
    <aside className="w-64 shrink-0 bg-bg-800 border-r border-bg-600/60 flex flex-col">
      <div className="px-5 py-5 border-b border-bg-600/60">
        <div className="flex items-center gap-3">
          <img
            src="/dsi-emblem.png"
            alt="ตราสัญลักษณ์ DSI"
            className="w-11 h-11 object-contain drop-shadow-[0_0_8px_rgba(212,160,23,0.5)]"
          />
          <div>
            <div className="text-[15px] font-semibold text-white leading-tight">DSI-IS</div>
            <div className="text-[11px] text-dsi-gold leading-tight">Intelligence System</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-all ${
                isActive
                  ? 'bg-dsi-cyan/10 text-dsi-cyan border-l-2 border-dsi-cyan shadow-glow'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-bg-700 border-l-2 border-transparent'
              }`
            }
          >
            <item.icon className="w-4 h-4 shrink-0" />
            <div className="leading-tight flex-1 min-w-0">
              <div className="font-medium flex items-center gap-1.5">
                {item.label}
                {item.accent && <span className="live-dot" style={{ background: '#e23c3c' }} />}
              </div>
              <div className="text-[10px] opacity-70">{item.short}</div>
            </div>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-bg-600/60 p-3">
        {user && (
          <div className="mb-3 px-2">
            <div className="text-[10px] text-gray-500 font-mono tracking-widest mb-0.5">{user.clearance}</div>
            <div className="text-sm font-medium text-white leading-tight">{user.name}</div>
            <div className="text-[10px] text-dsi-gold leading-tight mt-0.5">{user.position}</div>
          </div>
        )}
        <button
          onClick={logout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          ออกจากระบบ
        </button>
      </div>
    </aside>
  )
}
