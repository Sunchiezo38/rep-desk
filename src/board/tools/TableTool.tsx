import { useState } from 'react'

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

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40" onClick={onCancel}>
      <div className="w-[350px] rounded-lg bg-white p-5 shadow-xl" onClick={e => e.stopPropagation()}>
        <h3 className="mb-3 text-sm font-semibold text-gray-800">Создать таблицу</h3>

        <div className="mb-3 flex gap-3">
          <div>
            <label className="text-xs text-gray-500">Строки</label>
            <input type="number" min={1} max={10} value={rows} onChange={e => setRows(Number(e.target.value))}
              className="w-16 rounded border px-2 py-1 text-sm" onKeyDown={e => e.stopPropagation()} />
          </div>
          <div>
            <label className="text-xs text-gray-500">Столбцы</label>
            <input type="number" min={1} max={10} value={cols} onChange={e => setCols(Number(e.target.value))}
              className="w-16 rounded border px-2 py-1 text-sm" onKeyDown={e => e.stopPropagation()} />
          </div>
        </div>

        <div className="mb-3 flex flex-wrap gap-1">
          {PRESETS.map(p => (
            <button key={p.label} className="rounded border px-2 py-1 text-xs text-gray-600 hover:bg-gray-100"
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
          <button className="rounded border px-4 py-2 text-sm text-gray-600 hover:bg-gray-50" onClick={onCancel}>Отмена</button>
        </div>
      </div>
    </div>
  )
}
