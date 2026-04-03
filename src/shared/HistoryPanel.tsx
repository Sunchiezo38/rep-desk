import { useState } from 'react'

export interface HistoryEntry {
  id: string
  index: number
  type: string
  label: string
  timestamp: number
}

const TYPE_COLORS: Record<string, string> = {
  stroke: '#3b82f6',
  text: '#8b5cf6',
  latex: '#ec4899',
  shape: '#f59e0b',
  image: '#10b981',
  annotation: '#ef4444',
  delete: '#6b7280',
  other: '#94a3b8',
}

const TYPE_LABELS: Record<string, string> = {
  stroke: 'штрих',
  text: 'текст',
  latex: 'формула',
  shape: 'фигура',
  image: 'изобр.',
  annotation: 'пометка',
}

function getTypeColor(type: string): string {
  for (const [key, color] of Object.entries(TYPE_COLORS)) {
    if (type.includes(key)) return color
  }
  return TYPE_COLORS.other
}

export function HistoryPanel({
  entries,
  currentIndex,
  onSeekTo,
  onClose,
}: {
  entries: HistoryEntry[]
  currentIndex: number
  onSeekTo: (index: number) => void
  onClose: () => void
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  if (entries.length === 0) {
    return (
      <div className="flex h-full items-center justify-center p-4" style={{ color: 'var(--text-muted)' }}>
        <span className="text-sm">Пока нет действий</span>
      </div>
    )
  }

  return (
    <div className="flex h-[120px] flex-col" style={{ backgroundColor: 'var(--bg-card)', borderTop: '1px solid var(--border)' }}>
      {/* Header -- */}
      <div className="flex items-center justify-between px-3 py-1" style={{ borderBottom: '1px solid var(--border)' }}>
        <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
          История ({entries.length} действий)
        </span>
        <button className="text-xs" style={{ color: 'var(--text-muted)' }} onClick={onClose}>✕</button>
      </div>

      {/* Timeline -- */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden px-4 py-2">
        <div className="flex items-center gap-1" style={{ minWidth: entries.length * 28 }}>
          {entries.map((entry, i) => {
            const color = getTypeColor(entry.type)
            const isActive = i <= currentIndex
            const isCurrent = i === currentIndex
            const isHovered = hoveredId === entry.id

            return (
              <div key={entry.id} className="relative flex flex-col items-center pt-4" style={{ width: 24 }}>
                {/* Connecting line */}
                {i > 0 && (
                  <div
                    className="absolute top-[10px] -left-[13px]"
                    style={{
                      width: 24,
                      height: 2,
                      backgroundColor: isActive ? color : '#cbd5e1',
                    }}
                  />
                )}

                {/* Circle */}
                <button
                  className="relative z-10 flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all"
                  style={{
                    borderColor: color,
                    backgroundColor: isActive ? color : 'var(--bg-secondary)',
                    transform: isCurrent ? 'scale(1.3)' : isHovered ? 'scale(1.15)' : 'scale(1)',
                    boxShadow: isCurrent ? `0 0 6px ${color}40` : 'none',
                  }}
                  onClick={() => onSeekTo(i)}
                  onMouseEnter={() => setHoveredId(entry.id)}
                  onMouseLeave={() => setHoveredId(null)}
                />

                {/* Tooltip */}
                {isHovered && (
                  <div // eslint-disable-line jsx-a11y/mouse-events-have-key-events
                    className="absolute -top-8 z-50 whitespace-nowrap rounded px-2 py-0.5 text-[10px] font-medium text-white shadow-lg"
                    style={{ backgroundColor: color }}
                  >
                    {entry.label}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Legend -- */}
      <div className="flex gap-3 px-4 pb-1.5 border-t" style={{ borderColor: 'var(--border)' }}>
        {Object.entries(TYPE_LABELS).map(([type, label]) => (
          <span key={type} className="flex items-center gap-1 text-[10px]" style={{ color: 'var(--text-muted)' }}>
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: TYPE_COLORS[type] }} />
            {label}
          </span>
        ))}
      </div>
    </div>
  )
}
