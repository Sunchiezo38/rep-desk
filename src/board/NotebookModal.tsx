import { useState, useEffect } from 'react'

type NotebookBg = 'grid' | 'lined' | 'blank'

interface NotebookModalProps {
  onInsert: (width: number, height: number, background: NotebookBg) => void
  onCancel: () => void
}

const FORMATS = [
  { label: 'A4 вертикальная', width: 600, height: 850 },
  { label: 'A4 горизонтальная', width: 850, height: 600 },
  { label: 'A3', width: 850, height: 1200 },
]

const BACKGROUNDS: { value: NotebookBg; label: string }[] = [
  { value: 'grid', label: 'Клетка' },
  { value: 'lined', label: 'Линейка' },
  { value: 'blank', label: 'Чистый' },
]

export function NotebookModal({ onInsert, onCancel }: NotebookModalProps) {
  const [format, setFormat] = useState(0)
  const [bg, setBg] = useState<NotebookBg>('grid')

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onCancel])

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onCancel}>
      <div
        className="w-80 rounded-xl p-5 shadow-2xl max-h-[80vh] overflow-y-auto"
        style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
        onClick={e => e.stopPropagation()}
      >
        <h3 className="mb-3 text-sm font-semibold">Добавить тетрадку</h3>

        <div className="mb-3">
          <label className="mb-1 block text-xs" style={{ color: 'var(--text-secondary)' }}>Формат</label>
          <div className="flex gap-2">
            {FORMATS.map((f, i) => (
              <button
                key={f.label}
                className={`rounded border px-2 py-1 text-xs ${format === i ? 'border-blue-500 bg-blue-50 text-blue-700' : ''}`}
                style={{ borderColor: format === i ? undefined : 'var(--border)' }}
                onClick={() => setFormat(i)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="mb-1 block text-xs" style={{ color: 'var(--text-secondary)' }}>Фон</label>
          <div className="flex gap-2">
            {BACKGROUNDS.map(b => (
              <button
                key={b.value}
                className={`rounded border px-2 py-1 text-xs ${bg === b.value ? 'border-blue-500 bg-blue-50 text-blue-700' : ''}`}
                style={{ borderColor: bg === b.value ? undefined : 'var(--border)' }}
                onClick={() => setBg(b.value)}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            className="flex-1 rounded-lg px-3 py-2 text-sm font-medium text-white transition-colors"
            style={{ backgroundColor: 'var(--accent)' }}
            onClick={() => onInsert(FORMATS[format].width, FORMATS[format].height, bg)}
          >
            Создать
          </button>
          <button
            className="rounded px-3 py-2 text-sm"
            style={{ color: 'var(--text-secondary)' }}
            onClick={onCancel}
          >
            Отмена
          </button>
        </div>
      </div>
    </div>
  )
}
