import { useEffect, useState } from 'react'
import { Search, Bell, Activity, Clock } from 'lucide-react'
import { OSINT_SIGNALS } from '../../data/osint'

export default function TopBar({ title, subtitle }) {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const fmtDate = now.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })
  const fmtTime = now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

  const criticalCount = OSINT_SIGNALS.filter(s => s.severity === 'CRITICAL').length

  return (
    <header className="h-16 shrink-0 bg-bg-800 border-b border-bg-600/60 px-6 flex items-center justify-between">
      <div>
        <h1 className="text-lg font-semibold text-white leading-tight">{title}</h1>
        {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="ค้นหาคดี / เอนทิตี้ / เบอร์ / บัญชี..."
            className="w-80 pl-9 pr-3 py-2 bg-bg-900 border border-bg-600/60 rounded-md text-sm text-gray-200 placeholder:text-gray-600 focus:border-dsi-cyan/50 focus:outline-none"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-600 px-1.5 py-0.5 border border-bg-600 rounded">⌘K</div>
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-400 border-l border-bg-600/60 pl-4">
          <span className="live-dot" />
          <span className="text-dsi-green font-medium">LIVE</span>
          <span className="text-gray-600">·</span>
          <Activity className="w-3.5 h-3.5" />
          <span>3,621 signals/24h</span>
        </div>

        <button className="relative w-9 h-9 rounded-md border border-bg-600/60 hover:border-dsi-cyan/50 hover:bg-bg-700 flex items-center justify-center">
          <Bell className="w-4 h-4 text-gray-300" />
          {criticalCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-dsi-red text-[10px] font-bold text-white flex items-center justify-center px-1">
              {criticalCount}
            </span>
          )}
        </button>

        <div className="flex items-center gap-1.5 text-xs font-mono border-l border-bg-600/60 pl-4">
          <Clock className="w-3.5 h-3.5 text-gray-500" />
          <div className="text-right leading-tight">
            <div className="text-gray-300">{fmtTime}</div>
            <div className="text-gray-500 text-[10px]">{fmtDate}</div>
          </div>
        </div>
      </div>
    </header>
  )
}
