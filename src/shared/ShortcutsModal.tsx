import { useEffect } from 'react'

const SHORTCUTS = [
  { key: 'V', description: 'Select tool' },
  { key: 'B', description: 'Pen tool' },
  { key: 'E', description: 'Eraser tool' },
  { key: 'T', description: 'Text tool' },
  { key: 'F', description: 'LaTeX tool' },
  { key: 'L', description: 'Line tool' },
  { key: 'C', description: 'Circle tool' },
  { key: 'R', description: 'Rectangle tool' },
  { key: 'N', description: 'New page' },
  { key: 'Ctrl+Z', description: 'Undo' },
  { key: 'Ctrl+Y', description: 'Redo' },
  { key: 'Space + Drag', description: 'Pan canvas' },
  { key: 'Ctrl + Scroll', description: 'Zoom in/out' },
  { key: 'Shift', description: 'Constrain shapes (square / 45°)' },
  { key: 'Delete', description: 'Delete selected object' },
  { key: '?', description: 'Show shortcuts' },
]

export function ShortcutsModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="w-96 rounded-lg p-6 shadow-xl"
        style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Горячие клавиши</h2>
          <button
            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            onClick={onClose}
          >
            &times;
          </button>
        </div>
        <div className="max-h-80 space-y-1 overflow-y-auto">
          {SHORTCUTS.map(s => (
            <div key={s.key} className="flex items-center justify-between py-1">
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{s.description}</span>
              <kbd className="rounded border px-2 py-0.5 text-xs font-mono" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
                {s.key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
