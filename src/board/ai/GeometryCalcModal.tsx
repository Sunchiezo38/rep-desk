import { useState } from 'react'
import { SHAPES, calculateGeometry, type GeometryResult } from './GeometryCalculator'

export function GeometryCalcModal({ onClose, onInsertLatex }: { onClose: () => void; onInsertLatex?: (latex: string) => void }) {
  const [shapeId, setShapeId] = useState(SHAPES[0].id)
  const [values, setValues] = useState<Record<string, string>>({})
  const [result, setResult] = useState<GeometryResult | null>(null)

  const shape = SHAPES.find(s => s.id === shapeId)!

  const handleCalc = () => {
    const nums: Record<string, number> = {}
    for (const p of shape.params) {
      const v = parseFloat(values[p.key] || '')
      if (isNaN(v) || v <= 0) return
      nums[p.key] = v
    }
    setResult(calculateGeometry(shapeId, nums))
  }

  const handleShapeChange = (id: string) => {
    setShapeId(id)
    setValues({})
    setResult(null)
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-[480px] max-h-[80vh] overflow-y-auto rounded-xl p-6 shadow-2xl" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onClick={e => e.stopPropagation()}>
        <h2 className="mb-4 text-lg font-bold">📐 Геометрический калькулятор</h2>
        <select
          className="mb-3 w-full rounded border px-3 py-2 text-sm"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
          value={shapeId}
          onChange={e => handleShapeChange(e.target.value)}
        >
          {SHAPES.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        {shape.params.map(p => (
          <input
            key={p.key}
            className="mb-2 w-full rounded border px-3 py-2 text-sm"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
            placeholder={p.label}
            type="number"
            min="0"
            step="any"
            value={values[p.key] || ''}
            onChange={e => setValues(prev => ({ ...prev, [p.key]: e.target.value }))}
            onKeyDown={e => { e.stopPropagation(); if (e.key === 'Enter') handleCalc(); if (e.key === 'Escape') onClose() }}
          />
        ))}
        <button
          className="mb-4 w-full rounded-lg py-2 text-sm font-medium text-white"
          style={{ backgroundColor: 'var(--accent)' }}
          onClick={handleCalc}
        >
          Вычислить
        </button>
        {result && result.results.length > 0 && (
          <div className="rounded-lg p-4" style={{ backgroundColor: 'var(--bg-secondary)' }}>
            <div className="mb-2 text-sm font-bold" style={{ color: 'var(--accent)' }}>{result.shape}</div>
            {result.results.map((r, i) => (
              <div key={i} className="mb-2 flex items-center justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>{r.name}: <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>{r.formula}</span></span>
                <span className="font-bold" style={{ color: 'var(--text-primary)' }}>{r.value}</span>
              </div>
            ))}
            {onInsertLatex && (
              <button
                className="mt-3 rounded px-3 py-1 text-xs text-white"
                style={{ backgroundColor: 'var(--accent)' }}
                onClick={() => {
                  const latex = result.results.map(r => `${r.formula} = ${r.value}`).join(', \\quad ')
                  onInsertLatex(latex)
                  onClose()
                }}
              >
                Вставить на доску
              </button>
            )}
          </div>
        )}
        <button className="mt-4 w-full rounded-lg py-2 text-xs" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }} onClick={onClose}>Закрыть</button>
      </div>
    </div>
  )
}
