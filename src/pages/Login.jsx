import { useState } from 'react'
import { LockKeyhole, User, ArrowRight, Globe, Activity, Shield } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function Login() {
  const { login } = useApp()
  const [username, setUsername] = useState('officer.dsi')
  const [password, setPassword] = useState('••••••••••')
  const [loading, setLoading] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => login(username), 500)
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-bg-900 bg-grid relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-dsi-cyan/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-dsi-gold/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-md px-6">
        <div className="flex flex-col items-center gap-4 mb-8">
          <img
            src="/dsi-emblem.png"
            alt="ตราสัญลักษณ์กรมสอบสวนคดีพิเศษ"
            className="w-28 h-auto object-contain animate-pulse-slow"
            style={{ filter: 'drop-shadow(0 0 32px rgba(212,160,23,0.45))' }}
          />
          <div className="text-center">
            <div className="text-[11px] text-dsi-gold font-mono tracking-[0.25em]">DEPARTMENT OF SPECIAL INVESTIGATION</div>
            <div className="text-lg font-semibold text-white mt-0.5">กรมสอบสวนคดีพิเศษ · กระทรวงยุติธรรม</div>
          </div>
        </div>

        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">
            DSI <span className="text-dsi-cyan">Intelligence</span> System
          </h1>
          <p className="text-gray-400 text-sm">
            ระบบข่าวกรองอัจฉริยะสำหรับการสอบสวนคดีพิเศษ
          </p>
        </div>

        <form onSubmit={submit} className="card p-6 space-y-4">
          <div>
            <label className="block text-[11px] text-gray-400 uppercase tracking-widest mb-1.5">Username</label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 bg-bg-900 border border-bg-600/60 rounded-md text-sm text-gray-100 focus:border-dsi-cyan/50 focus:outline-none"
                autoFocus
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-gray-400 uppercase tracking-widest mb-1.5">Password</label>
            <div className="relative">
              <LockKeyhole className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 bg-bg-900 border border-bg-600/60 rounded-md text-sm text-gray-100 focus:border-dsi-cyan/50 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px]">
            <label className="flex items-center gap-1.5 text-gray-400 cursor-pointer">
              <input type="checkbox" className="accent-dsi-cyan" />
              จำข้อมูลเครื่องนี้
            </label>
            <a href="#" className="text-dsi-cyan hover:underline">ลืมรหัสผ่าน?</a>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-md bg-dsi-cyan/20 border border-dsi-cyan/50 text-dsi-cyan font-medium text-sm hover:bg-dsi-cyan/30 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Shield className="w-4 h-4 animate-pulse" />
                กำลังตรวจสอบสิทธิ์...
              </>
            ) : (
              <>
                เข้าสู่ระบบ
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="flex items-center justify-center gap-4 mt-6 text-[11px] text-gray-500 font-mono">
          <div className="flex items-center gap-1.5"><Globe className="w-3 h-3" /> Cyber Agent · 7 sources</div>
          <div className="w-1 h-1 bg-gray-700 rounded-full" />
          <div className="flex items-center gap-1.5"><Activity className="w-3 h-3 text-dsi-green" /> LIVE</div>
          <div className="w-1 h-1 bg-gray-700 rounded-full" />
          <div className="flex items-center gap-1.5"><LockKeyhole className="w-3 h-3" /> TLS 1.3 · E2E</div>
        </div>

        <div className="mt-6 text-center text-[10px] text-gray-600 font-mono leading-relaxed">
          <div>⚠ SYSTEM ACCESS IS MONITORED AND LOGGED</div>
          <div>UNAUTHORIZED USE IS PROHIBITED · BUILD 0.1.0-mockup</div>
        </div>
      </div>
    </div>
  )
}
