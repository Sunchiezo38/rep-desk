import { useState, useEffect } from 'react'

type Tab = 'grades' | 'math' | 'arrows'

const STICKERS: Record<Tab, string[]> = {
  grades: ['⭐', '👍', '💪', '🎯', '🏆', '✅', '❌', '⚠️', '❓', '💡'],
  math: ['∑', '∫', '∞', 'π', '√', '≈', '≠', '≤', '≥', '∈', '∉', '⊂', '∪', '∩', '∅'],
  arrows: ['⬆️', '⬇️', '⬅️', '➡️', '↗️', '↘️', '↙️', '↖️', '↕️', '↔️'],
}

const TABS: { id: Tab; label: string }[] = [
  { id: 'grades', label: 'Оценки' },
  { id: 'math', label: 'Математика' },
  { id: 'arrows', label: 'Стрелки' },
]

export function StickerPanel({
  onSelect,
  onClose,
}: {
  onSelect: (emoji: string) => void
  onClose: () => void
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const [tab, setTab] = useState<Tab>('grades')

  return (
    <div className="fixed bottom-[80px] left-16 z-[60] w-[260px] rounded-lg border p-3 shadow-lg" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)' }}>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Стикеры</span>
        <button className="text-xs hover:opacity-70" style={{ color: 'var(--text-muted)' }} onClick={onClose}>&times;</button>
      </div>
      <div className="mb-2 flex gap-1">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`rounded px-2 py-0.5 text-xs ${tab === t.id ? 'bg-blue-100 text-blue-700' : 'hover:bg-[var(--bg-hover)]'}`}
            style={tab !== t.id ? { color: 'var(--text-muted)' } : undefined}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1">
        {STICKERS[tab].map(emoji => (
          <button
            key={emoji}
            className="flex h-9 w-9 items-center justify-center rounded text-lg hover:bg-[var(--bg-hover)]"
            onClick={() => onSelect(emoji)}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  )
}
