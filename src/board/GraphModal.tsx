import { useState } from 'react'

interface GraphModalProps {
  onInsert: (expression: string, color: string) => void
  onCancel: () => void
}

const PRESETS = [
  { label: 'y = x²', expr: 'x^2' },
  { label: 'y = sin(x)', expr: 'sin(x)' },
  { label: 'y = cos(x)', expr: 'cos(x)' },
  { label: 'y = 1/x', expr: '1/x' },
  { label: 'y = sqrt(x)', expr: 'sqrt(x)' },
  { label: 'y = |x|', expr: 'abs(x)' },
]

export function GraphModal({ onInsert, onCancel }: GraphModalProps) {
  const [expr, setExpr] = useState('')
  const [color, setColor] = useState('#1E88E5')

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onPointerDown={e => { e.stopPropagation(); if (e.target === e.currentTarget) onCancel() }}
      onKeyDown={e => e.stopPropagation()}
    >
      <div className="w-[400px] rounded-xl p-5 shadow-2xl max-h-[80vh] overflow-y-auto" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onPointerDown={e => e.stopPropagation()}>
        <h3 className="mb-2 text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Построить график</h3>
        <input
          className="mb-2 w-full rounded border px-3 py-2 font-mono text-sm focus:border-blue-400 focus:outline-none"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
          value={expr}
          onChange={e => setExpr(e.target.value)}
          placeholder="e.g. x^2, sin(x), 1/x"
          autoFocus
          onKeyDown={e => {
            e.stopPropagation()
            if (e.key === 'Enter' && expr.trim()) onInsert(expr.trim(), color)
            if (e.key === 'Escape') onCancel()
          }}
        />
        <div className="mb-2 flex flex-wrap gap-1">
          {PRESETS.map(p => (
            <button
              key={p.expr}
              className="rounded border px-2 py-1 font-mono text-xs hover:bg-[var(--bg-hover)]"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}
              onClick={() => setExpr(p.expr)}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="mb-3 flex items-center gap-2">
          <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Цвет:</label>
          <input type="color" className="h-7 w-10 cursor-pointer rounded border" value={color} onChange={e => setColor(e.target.value)} />
        </div>
        <div className="flex justify-end gap-2">
          <button className="rounded px-3 py-1.5 text-sm hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-secondary)' }} onClick={onCancel}>Отмена</button>
          <button
            className="rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors disabled:opacity-40"
            style={{ backgroundColor: 'var(--accent)' }}
            disabled={!expr.trim()}
            onClick={() => onInsert(expr.trim(), color)}
          >
            Построить
          </button>
        </div>
      </div>
    </div>
  )
}

// Simple expression evaluator
export function evaluateExpression(expression: string, x: number): number {
  const expr = expression
    .replace(/\^/g, '**')
    .replace(/sqrt\(/g, 'Math.sqrt(')
    .replace(/sin\(/g, 'Math.sin(')
    .replace(/cos\(/g, 'Math.cos(')
    .replace(/tan\(/g, 'Math.tan(')
    .replace(/abs\(/g, 'Math.abs(')
    .replace(/log\(/g, 'Math.log10(')
    .replace(/ln\(/g, 'Math.log(')
    .replace(/\bpi\b/g, 'Math.PI')
    .replace(/\be\b/g, 'Math.E')
    .replace(/\bx\b/g, `(${x})`)
  try {
    // eslint-disable-next-line no-new-func
    const result = new Function(`return ${expr}`)() as number
    if (!isFinite(result)) return NaN
    return result
  } catch {
    return NaN
  }
}
