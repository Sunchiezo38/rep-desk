import { useState, useEffect } from 'react'

export interface TableObject {
  id: string
  x: number
  y: number
  rows: number
  cols: number
  cellWidth: number
  cellHeight: number
  cells: string[][]
  color: string
}

export function createTable(rows: number, cols: number, x = 100, y = 200, color = '#333'): TableObject {
  return {
    id: crypto.randomUUID(),
    x, y, rows, cols,
    cellWidth: 120,
    cellHeight: 40,
    cells: Array.from({ length: rows }, () => Array.from({ length: cols }, () => '')),
    color,
  }
}

const PRESETS = [
  { label: '2x2', rows: 2, cols: 2 },
  { label: '3x3', rows: 3, cols: 3 },
  { label: 'Значения f(x)', rows: 2, cols: 6 },
  { label: 'Истинность', rows: 5, cols: 3 },
]

export function TableCreatorModal({
  onInsert,
  onCancel,
}: {
  onInsert: (table: TableObject) => void
  onCancel: () => void
}) {
  const [rows, setRows] = useState(3)
  const [cols, setCols] = useState(3)

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onCancel])

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40" onClick={onCancel}>
      <div className="w-[350px] rounded-lg p-5 shadow-xl max-h-[80vh] overflow-y-auto" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onClick={e => e.stopPropagation()}>
        <h3 className="mb-3 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Создать таблицу</h3>

        <div className="mb-3 flex gap-3">
          <div>
            <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Строки</label>
            <input type="number" min={1} max={10} value={rows} onChange={e => setRows(Number(e.target.value))}
              className="w-16 rounded border px-2 py-1 text-sm"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
              onKeyDown={e => e.stopPropagation()} />
          </div>
          <div>
            <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Столбцы</label>
            <input type="number" min={1} max={10} value={cols} onChange={e => setCols(Number(e.target.value))}
              className="w-16 rounded border px-2 py-1 text-sm"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
              onKeyDown={e => e.stopPropagation()} />
          </div>
        </div>

        <div className="mb-3 flex flex-wrap gap-1">
          {PRESETS.map(p => (
            <button key={p.label} className="rounded border px-2 py-1 text-xs hover:bg-[var(--bg-hover)]"
              style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
              onClick={() => { setRows(p.rows); setCols(p.cols) }}>
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button className="flex-1 rounded bg-blue-500 py-2 text-sm text-white hover:bg-blue-600"
            onClick={() => onInsert(createTable(rows, cols))}>
            Создать
          </button>
          <button className="rounded border px-4 py-2 text-sm hover:bg-[var(--bg-hover)]"
            style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
            onClick={onCancel}>Отмена</button>
        </div>
      </div>
    </div>
  )
}
