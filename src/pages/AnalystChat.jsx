import { useState, useRef, useEffect } from 'react'
import {
  Sparkles, Plus, Trash2, Download, MoreVertical, Send, Loader2, Edit3, Check, X,
  FileText, Network, Radio, GitCompare, MessageSquare, Link as LinkIcon, Clock,
} from 'lucide-react'
import { useWorkbench } from '../context/WorkbenchContext'
import { useCases } from '../context/CasesContext'
import { QUERY_LIBRARY } from '../data/queryLibrary'
import { mockAIResponse } from '../utils/mockAI'
import ChatMessage from '../components/chat/ChatMessage'

const CATEGORY_ICONS = { FileText, Network, Sparkles, Radio, GitCompare }

export default function AnalystChat() {
  const { sessions, currentSession, newSession, selectSession, updateSession, deleteSession, appendMessage } = useWorkbench()
  const { cases } = useCases()

  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [editingTitle, setEditingTitle] = useState(false)
  const [titleBuf, setTitleBuf] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [openedCategory, setOpenedCategory] = useState('summary')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [currentSession?.messages, loading])

  const sessionId = currentSession?.id
  const messages = currentSession?.messages || []

  const send = (text) => {
    const q = (text ?? input).trim()
    if (!q || !sessionId) return
    appendMessage(sessionId, { role: 'user', content: q })
    setInput('')
    setLoading(true)
    setTimeout(() => {
      appendMessage(sessionId, mockAIResponse(q))
      setLoading(false)
    }, 900 + Math.random() * 600)
  }

  const startEditTitle = () => {
    setTitleBuf(currentSession?.title || '')
    setEditingTitle(true)
  }
  const saveTitle = () => {
    const t = titleBuf.trim() || 'สนทนาใหม่'
    updateSession(sessionId, { title: t })
    setEditingTitle(false)
  }

  const linkedCase = currentSession?.linkedCaseId ? cases.find(c => c.id === currentSession.linkedCaseId) : null

  const exportSession = () => {
    if (!currentSession) return
    const lines = []
    lines.push(`# ${currentSession.title}`)
    lines.push(`- สร้าง: ${new Date(currentSession.createdAt).toLocaleString('th-TH')}`)
    if (linkedCase) lines.push(`- เชื่อมคดี: ${linkedCase.id} · ${linkedCase.title}`)
    lines.push('')
    for (const m of currentSession.messages) {
      lines.push(m.role === 'user' ? `## 🗣 Analyst` : `## 🤖 AI`)
      lines.push(m.content)
      lines.push('')
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `investigation-${currentSession.title.replace(/[^a-zA-Z0-9ก-๙]+/g, '_').slice(0, 40)}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  const onDeleteSession = () => {
    if (!currentSession) return
    if (window.confirm(`ลบ "${currentSession.title}"?`)) deleteSession(sessionId)
    setMenuOpen(false)
  }

  return (
    <div className="p-6 grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-4" style={{ height: 'calc(100vh - 64px)' }} onClick={() => setMenuOpen(false)}>
      {/* LEFT — Sessions + Query Library + Case link */}
      <div className="card flex flex-col overflow-hidden min-h-0">
        {/* Header */}
        <div className="px-4 py-3 border-b border-bg-600/60 shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-dsi-cyan" />
            <div className="text-sm font-semibold text-white">AI Agent</div>
          </div>
          <div className="text-[11px] text-gray-400 mt-0.5">ผู้ช่วย AI · เก็บบทสนทนาแยกหัวข้อ · export เป็นรายงาน</div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Sessions */}
          <div className="p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest flex items-center gap-1">
                <MessageSquare className="w-3 h-3" /> Sessions ({sessions.length})
              </div>
              <button
                onClick={newSession}
                className="text-[11px] flex items-center gap-1 px-2 py-1 rounded bg-dsi-cyan/15 border border-dsi-cyan/40 text-dsi-cyan hover:bg-dsi-cyan/25"
              >
                <Plus className="w-3 h-3" /> ใหม่
              </button>
            </div>
            <div className="space-y-1">
              {sessions.map(s => {
                const lc = s.linkedCaseId ? cases.find(c => c.id === s.linkedCaseId) : null
                const active = s.id === sessionId
                return (
                  <button
                    key={s.id}
                    onClick={() => selectSession(s.id)}
                    className={`w-full text-left p-2 rounded-md border transition-colors ${
                      active ? 'bg-dsi-cyan/10 border-dsi-cyan/50' : 'border-bg-600/60 hover:border-bg-600'
                    }`}
                  >
                    <div className={`text-[12px] leading-tight truncate ${active ? 'text-white font-medium' : 'text-gray-300'}`}>
                      {s.title}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-gray-500 mt-1">
                      <Clock className="w-2.5 h-2.5" />
                      <span>{new Date(s.updatedAt).toLocaleDateString('th-TH', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                      <span className="ml-auto">{s.messages.length} msg</span>
                    </div>
                    {lc && (
                      <div className="mt-1 text-[10px] text-dsi-cyan font-mono flex items-center gap-1 truncate">
                        <LinkIcon className="w-2.5 h-2.5 shrink-0" /> {lc.id}
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Query Library */}
          <div className="px-3 pb-3">
            <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-2">Query Library</div>
            <div className="space-y-1">
              {QUERY_LIBRARY.map(cat => {
                const Icon = CATEGORY_ICONS[cat.icon] || FileText
                const open = openedCategory === cat.id
                return (
                  <div key={cat.id} className="border border-bg-600/60 rounded">
                    <button
                      onClick={() => setOpenedCategory(open ? null : cat.id)}
                      className="w-full flex items-center gap-2 px-2 py-1.5 text-left hover:bg-bg-700/40"
                    >
                      <Icon className="w-3.5 h-3.5" style={{ color: cat.color }} />
                      <span className="text-[12px] text-gray-200 flex-1">{cat.label}</span>
                      <span className="text-[10px] text-gray-600">{open ? '−' : '+'}</span>
                    </button>
                    {open && (
                      <div className="border-t border-bg-600/40 p-1.5 space-y-0.5 bg-bg-900/40">
                        {cat.queries.map((q, i) => (
                          <button
                            key={i}
                            onClick={() => send(q)}
                            className="w-full text-left px-2 py-1 text-[11px] text-gray-300 hover:text-dsi-cyan hover:bg-bg-800/80 rounded"
                          >
                            → {q}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* MAIN — Chat area */}
      <div className="card flex flex-col overflow-hidden min-h-0">
        {/* Session header */}
        <div className="px-4 py-3 border-b border-bg-600/60 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            {editingTitle ? (
              <div className="flex items-center gap-1 flex-1">
                <input
                  value={titleBuf}
                  onChange={e => setTitleBuf(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') saveTitle(); if (e.key === 'Escape') setEditingTitle(false) }}
                  className="flex-1 px-2 py-1 bg-bg-900 border border-dsi-cyan/40 rounded text-sm focus:outline-none focus:border-dsi-cyan"
                  autoFocus
                />
                <button onClick={saveTitle} className="p-1 text-dsi-green hover:bg-bg-700 rounded"><Check className="w-4 h-4" /></button>
                <button onClick={() => setEditingTitle(false)} className="p-1 text-gray-500 hover:text-white rounded"><X className="w-4 h-4" /></button>
              </div>
            ) : (
              <>
                <div className="text-sm font-semibold text-white truncate">{currentSession?.title || 'สนทนา'}</div>
                <button onClick={startEditTitle} className="text-gray-500 hover:text-dsi-cyan shrink-0"><Edit3 className="w-3.5 h-3.5" /></button>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Link to case dropdown */}
            <select
              value={currentSession?.linkedCaseId || ''}
              onChange={e => updateSession(sessionId, { linkedCaseId: e.target.value || null })}
              className="px-2 py-1.5 bg-bg-900 border border-bg-600/60 rounded text-[11px] text-gray-300 focus:border-dsi-cyan/50 focus:outline-none max-w-[180px]"
              title="เชื่อม session นี้กับคดี"
            >
              <option value="">🔗 ยังไม่เชื่อมคดี</option>
              {cases.map(c => <option key={c.id} value={c.id}>{c.id} · {c.title.slice(0, 30)}</option>)}
            </select>
            <button
              onClick={exportSession}
              disabled={!messages.length}
              className="btn btn-ghost text-[11px] flex items-center gap-1 border border-bg-600/60 disabled:opacity-40"
              title="Export เป็น Markdown report"
            >
              <Download className="w-3 h-3" /> Export
            </button>
            <div className="relative">
              <button onClick={(e) => { e.stopPropagation(); setMenuOpen(o => !o) }} className="btn btn-ghost p-1.5 border border-bg-600/60">
                <MoreVertical className="w-3.5 h-3.5" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-9 z-20 w-40 card bg-bg-800 py-1 shadow-xl" onClick={e => e.stopPropagation()}>
                  <button onClick={onDeleteSession} className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10">
                    <Trash2 className="w-3.5 h-3.5" /> ลบ session
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Linked case context */}
        {linkedCase && (
          <div className="px-4 py-2 border-b border-bg-600/40 bg-dsi-cyan/5 text-[11px] text-gray-300 flex items-center gap-2 shrink-0">
            <LinkIcon className="w-3 h-3 text-dsi-cyan" />
            <span>เชื่อมกับคดี</span>
            <a href={`/cases/${linkedCase.id}`} className="font-mono text-dsi-cyan hover:underline">{linkedCase.id}</a>
            <span className="text-gray-500">·</span>
            <span className="text-white truncate">{linkedCase.title}</span>
            <span className="ml-auto text-[10px] text-gray-500">AI จะใช้ context ของคดีนี้ในการตอบ</span>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center text-gray-500">
              <div className="w-14 h-14 mb-3 rounded-lg bg-dsi-cyan/15 border border-dsi-cyan/30 flex items-center justify-center">
                <Sparkles className="w-7 h-7 text-dsi-cyan" />
              </div>
              <div className="text-lg font-semibold text-white mb-1">เริ่ม สนทนาใหม่</div>
              <div className="text-xs mb-5 max-w-md">
                ถามคำถามกับ AI Analyst เพื่อวิเคราะห์ข้อมูลข่าวกรอง · ใช้ Query Library ด้านซ้ายหรือพิมพ์คำถามเองก็ได้
              </div>
              <div className="grid grid-cols-2 gap-2 max-w-2xl w-full">
                {QUERY_LIBRARY.slice(0, 4).map(cat => {
                  const Icon = CATEGORY_ICONS[cat.icon]
                  return (
                    <button
                      key={cat.id}
                      onClick={() => send(cat.queries[0])}
                      className="card card-hover p-3 text-left flex items-start gap-2"
                    >
                      <Icon className="w-4 h-4 mt-0.5" style={{ color: cat.color }} />
                      <div className="min-w-0">
                        <div className="text-[12px] text-white font-medium">{cat.label}</div>
                        <div className="text-[11px] text-gray-400 truncate">{cat.queries[0]}</div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {messages.map((m, i) => <ChatMessage key={i} message={m} />)}

          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-md bg-dsi-cyan/15 border border-dsi-cyan/30 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-dsi-cyan animate-pulse" />
              </div>
              <div className="bg-bg-800 border border-bg-600/60 rounded-lg px-4 py-3 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-dsi-cyan" />
                <span className="text-xs text-gray-400">กำลังวิเคราะห์...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="border-t border-bg-600/60 p-3 shrink-0">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder="ถาม AI analyst หรือเลือก query จาก library..."
              className="flex-1 px-3 py-2 bg-bg-900 border border-bg-600/60 rounded-md text-sm text-gray-200 placeholder:text-gray-600 focus:border-dsi-cyan/50 focus:outline-none"
            />
            <button
              onClick={() => send()}
              disabled={!input.trim() || loading}
              className="px-4 py-2 rounded-md bg-dsi-cyan/20 border border-dsi-cyan/50 text-dsi-cyan font-medium text-sm hover:bg-dsi-cyan/30 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> ส่ง
            </button>
          </div>
          <div className="text-[10px] text-gray-600 mt-1.5 text-center">
            🔒 บันทึก audit ทุกคำถาม · session เก็บใน browser นี้เท่านั้น · กด Export เพื่อบันทึกถาวร
          </div>
        </div>
      </div>
    </div>
  )
}
