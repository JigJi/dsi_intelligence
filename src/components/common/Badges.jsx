import { CATEGORIES, SEVERITY, CASE_STATUS } from '../../data/categories'

export function CategoryBadge({ id, size = 'sm' }) {
  const c = CATEGORIES[id]
  if (!c) return null
  const Icon = c.icon
  const sizeClass = size === 'xs' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-0.5'
  return (
    <span className={`label-chip ${c.bg} ${c.text} ${c.border} border ${sizeClass}`}>
      <Icon className="w-3 h-3" />
      {c.short}
    </span>
  )
}

export function SeverityBadge({ level, size = 'sm' }) {
  const s = SEVERITY[level]
  if (!s) return null
  const sizeClass = size === 'xs' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-0.5'
  return (
    <span className={`label-chip ${s.bg} ${s.text} ${s.border} border ${sizeClass} uppercase font-semibold`}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.color }} />
      {s.label}
    </span>
  )
}

export function StatusBadge({ status }) {
  const s = CASE_STATUS[status]
  if (!s) return null
  return (
    <span className="label-chip text-xs px-2 py-0.5 border border-bg-600/80" style={{ color: s.color }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.color }} />
      {s.label}
    </span>
  )
}

