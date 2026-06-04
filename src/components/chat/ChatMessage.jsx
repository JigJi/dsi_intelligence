import { Sparkles, User as UserIcon, FileText, Network, Radio } from 'lucide-react'

function formatMarkdown(text) {
  // Very simple MD: **bold**, line breaks, lists
  const lines = text.split('\n')
  return lines.map((line, i) => {
    if (line.trim() === '') return <div key={i} className="h-2" />
    const parts = line.split(/(\*\*[^*]+\*\*)/g).map((p, j) => {
      if (p.startsWith('**') && p.endsWith('**')) {
        return <strong key={j} className="text-white">{p.slice(2, -2)}</strong>
      }
      return <span key={j}>{p}</span>
    })
    if (line.startsWith('- ') || /^\d+\./.test(line)) {
      return <div key={i} className="ml-3 text-gray-300">{parts}</div>
    }
    return <div key={i} className="text-gray-300">{parts}</div>
  })
}

const CITATION_ICONS = { case: FileText, entity: Network, osint: Radio }
const CITATION_COLORS = { case: 'text-dsi-gold border-dsi-gold/40 bg-dsi-gold/10', entity: 'text-dsi-cyan border-dsi-cyan/40 bg-dsi-cyan/10', osint: 'text-violet-400 border-violet-400/40 bg-violet-400/10' }

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user'
  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-md shrink-0 flex items-center justify-center ${isUser ? 'bg-bg-700' : 'bg-dsi-cyan/15 border border-dsi-cyan/30'}`}>
        {isUser ? <UserIcon className="w-4 h-4 text-gray-300" /> : <Sparkles className="w-4 h-4 text-dsi-cyan" />}
      </div>
      <div className={`flex-1 min-w-0 ${isUser ? 'text-right' : ''}`}>
        <div className={`inline-block max-w-[92%] px-4 py-3 rounded-lg text-sm leading-relaxed ${
          isUser ? 'bg-bg-700 text-white text-left' : 'bg-bg-800 border border-bg-600/60 text-gray-300 text-left'
        }`}>
          {isUser ? message.content : formatMarkdown(message.content)}
        </div>

        {!isUser && message.citations && message.citations.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
            <span className="text-gray-500">อ้างอิง:</span>
            {message.citations.map((c, i) => {
              const Icon = CITATION_ICONS[c.type]
              return (
                <span key={i} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${CITATION_COLORS[c.type]}`}>
                  <Icon className="w-3 h-3" />
                  {c.label}
                </span>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
