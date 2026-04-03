import { useEffect } from 'react'

const SHORTCUTS = [
  { key: 'V', description: 'Указатель' },
  { key: 'B', description: 'Карандаш' },
  { key: 'H', description: 'Маркер' },
  { key: 'E', description: 'Ластик' },
  { key: 'T', description: 'Текст' },
  { key: 'F', description: 'Формула LaTeX' },
  { key: 'L', description: 'Линия' },
  { key: 'A', description: 'Стрелка' },
  { key: 'C', description: 'Круг' },
  { key: 'R', description: 'Прямоугольник' },
  { key: 'G', description: 'График' },
  { key: 'N', description: 'Новая страница' },
  { key: 'Ctrl+Z', description: 'Отменить' },
  { key: 'Ctrl+Y', description: 'Повторить' },
  { key: 'Ctrl+S', description: 'Сохранить' },
  { key: 'Ctrl+C', description: 'Копировать' },
  { key: 'Ctrl+V', description: 'Вставить' },
  { key: 'Ctrl+D', description: 'Дублировать' },
  { key: 'Ctrl+0', description: 'Сбросить масштаб' },
  { key: 'Space + Drag', description: 'Перемещение по доске' },
  { key: 'Ctrl + Scroll', description: 'Масштаб' },
  { key: 'Shift', description: 'Ровные фигуры (квадрат / 45°)' },
  { key: 'Delete', description: 'Удалить выделенное' },
  { key: '←/→', description: 'Предыдущая/следующая страница' },
  { key: 'Escape', description: 'Снять выделение' },
  { key: '?', description: 'Эта справка' },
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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-96 rounded-xl p-6 shadow-2xl max-h-[80vh] overflow-y-auto"
        style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Горячие клавиши</h2>
          <button
            className="rounded p-1 hover:bg-[var(--bg-hover)]"
            style={{ color: 'var(--text-muted)' }}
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
