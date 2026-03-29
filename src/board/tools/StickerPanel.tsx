import { useState } from 'react'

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
  const [tab, setTab] = useState<Tab>('grades')

  return (
    <div className="fixed bottom-[80px] left-16 z-[60] w-[260px] rounded-lg border border-gray-200 bg-white p-3 shadow-lg">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-medium text-gray-700">Стикеры</span>
        <button className="text-xs text-gray-400 hover:text-gray-600" onClick={onClose}>&times;</button>
      </div>
      <div className="mb-2 flex gap-1">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`rounded px-2 py-0.5 text-xs ${tab === t.id ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'}`}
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
            className="flex h-9 w-9 items-center justify-center rounded text-lg hover:bg-gray-100"
            onClick={() => onSelect(emoji)}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  )
}
