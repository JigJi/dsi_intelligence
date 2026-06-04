import { Lock } from 'lucide-react'
import { CLASSIFICATION } from '../../data/classification'

export default function ClassificationBadge({ id, size = 'sm' }) {
  const c = CLASSIFICATION[id]
  if (!c) return null
  const pad = size === 'xs' ? 'text-[10px] px-1.5 py-0.5' : 'text-[11px] px-2 py-0.5'
  return (
    <span className={`label-chip border font-medium ${pad} ${c.bg} ${c.text} ${c.border}`} title={c.desc}>
      <Lock className={size === 'xs' ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
      {c.short}
    </span>
  )
}
