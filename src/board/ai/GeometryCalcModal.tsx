import { useState } from 'react'
import { SHAPES, calculateGeometry, type GeometryResult } from './GeometryCalculator'
import katex from 'katex'

export function GeometryCalcModal({ onClose, onInsertLatex }: {
  onClose: () => void
  onInsertLatex?: (latex: string, x: number, y: number) => void
}) {
  const [shapeId, setShapeId] = useState(SHAPES[0].id)
  const [params, setParams] = useState<Record<string, string>>({})
  const [result, setResult] = useState<GeometryResult | null>(null)

  const shape = SHAPES.find(s => s.id === shapeId)!

  const handleShapeChange = (id: string) => {
    setShapeId(id)
    setParams({})
    setResult(null)
  }

  const handleParam = (key: string, val: string) => {
    setParams(prev => ({ ...prev, [key]: val }))
  }

  const canCalculate = shape.params.every(p => {
    const v = params[p.key]
    return v !== undefined && v.trim() !== '' && !isNaN(Number(v)) && Number(v) > 0
  })

  const handleCalculate = () => {
    if (!canCalculate) return
    const numParams: Record<string, number> = {}
    for (const p of shape.params) {
      numParams[p.key] = Number(params[p.key])
    }
    setResult(calculateGeometry(shapeId, numParams))
  }

  const renderLatex = (tex: string): string => {
    try {
      return katex.renderToString(tex, { throwOnError: false })
    } catch {
      return tex
    }
  }

  const buildFullLatex = (): string => {
    if (!result) return ''
    const lines = result.results.map(r =>
      `${r.formula} = ${r.value}`
    )
    return `\\textbf{${result.shape}} \\\\\n` + lines.join(' \\\\\n')
  }

  const handleInsert = () => {
    if (!result || !onInsertLatex) return
    const latex = buildFullLatex()
    const cx = window.innerWidth / 2
    const cy = window.innerHeight / 2
    onInsertLatex(latex, cx, cy)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-lg p-6 shadow-xl max-h-[80vh] overflow-y-auto"
        style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
        onClick={e => e.stopPropagation()}
      >
        <h2 className="mb-4 text-lg font-semibold">Калькулятор геометрии</h2>

        {/* Shape selector */}
        <select
          className="mb-4 w-full rounded border px-3 py-2 text-sm focus:outline-none"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
          value={shapeId}
          onChange={e => handleShapeChange(e.target.value)}
        >
          {SHAPES.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>

        {/* Parameter inputs */}
        <div className="mb-4 space-y-2">
          {shape.params.map(p => (
            <div key={p.key} className="flex items-center gap-3">
              <label className="w-28 text-sm font-medium">{p.label}</label>
              <input
                type="number"
                min="0"
                step="any"
                className="flex-1 rounded border px-3 py-1.5 text-sm focus:outline-none"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                value={params[p.key] ?? ''}
                onChange={e => handleParam(p.key, e.target.value)}
                placeholder="0"
                onKeyDown={e => {
                  e.stopPropagation()
                  if (e.key === 'Enter') handleCalculate()
                  if (e.key === 'Escape') onClose()
                }}
              />
            </div>
          ))}
        </div>

        {/* Calculate button */}
        <button
          className="mb-4 w-full rounded bg-blue-500 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-40"
          disabled={!canCalculate}
          onClick={handleCalculate}
        >
          Вычислить
        </button>

        {/* Results */}
        {result && (
          <div
            className="mb-4 rounded border p-4"
            style={{ borderColor: 'var(--border)' }}
          >
            <h3 className="mb-3 text-sm font-semibold">{result.shape}</h3>
            <div className="space-y-2">
              {result.results.map((r, i) => (
                <div key={i} className="flex items-baseline justify-between gap-2">
                  <span className="text-sm opacity-70">{r.name}:</span>
                  <span
                    className="text-sm"
                    dangerouslySetInnerHTML={{
                      __html: renderLatex(`${r.formula} = ${r.value}`),
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Insert to board button */}
            {onInsertLatex && (
              <button
                className="mt-3 w-full rounded bg-green-500 py-2 text-sm font-medium text-white hover:bg-green-600"
                onClick={handleInsert}
              >
                Вставить на доску
              </button>
            )}
          </div>
        )}

        <button
          className="w-full rounded py-2 text-sm opacity-60 hover:opacity-100"
          style={{ color: 'var(--text-primary)' }}
          onClick={onClose}
        >
          Закрыть
        </button>
      </div>
    </div>
  )
}
