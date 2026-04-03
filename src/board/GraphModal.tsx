import { useState, useRef, useEffect, useCallback } from 'react'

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
  { label: 'y = e\u02E3', expr: 'exp(x)' },
  { label: 'y = ln(x)', expr: 'ln(x)' },
]

export function GraphModal({ onInsert, onCancel }: GraphModalProps) {
  const [expr, setExpr] = useState('')
  const [color, setColor] = useState('#1E88E5')
  const [isValid, setIsValid] = useState(true)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const checkValid = useCallback((e: string) => {
    if (!e.trim()) { setIsValid(true); return }
    const v = evaluateExpression(e, 1)
    setIsValid(!isNaN(v))
  }, [])

  useEffect(() => { checkValid(expr) }, [expr, checkValid])

  // Draw preview canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const W = 200, H = 200
    canvas.width = W; canvas.height = H
    ctx.clearRect(0, 0, W, H)
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, W, H)

    const xMin = -5, xMax = 5
    const toCanvasX = (x: number) => ((x - xMin) / (xMax - xMin)) * W
    const cx0 = toCanvasX(0), cy0 = H / 2

    // Auto-scale Y: sample function
    let yAbsMax = 5
    if (expr.trim()) {
      let sampledMax = 0
      for (let px = 0; px < W; px++) {
        const xVal = xMin + (px / W) * (xMax - xMin)
        const yVal = evaluateExpression(expr, xVal)
        if (isFinite(yVal)) sampledMax = Math.max(sampledMax, Math.abs(yVal))
      }
      if (sampledMax > 0) yAbsMax = Math.min(Math.max(sampledMax * 1.2, 1), 100)
    }
    const yMin = -yAbsMax, yMax = yAbsMax
    const toCanvasY = (y: number) => H - ((y - yMin) / (yMax - yMin)) * H

    // Grid
    ctx.strokeStyle = '#e0e0e0'
    ctx.lineWidth = 0.5
    for (let i = Math.ceil(xMin); i <= Math.floor(xMax); i++) {
      const px = toCanvasX(i)
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, H); ctx.stroke()
    }
    const yStep = Math.max(1, Math.floor(yAbsMax / 5))
    for (let i = Math.ceil(yMin / yStep) * yStep; i <= Math.floor(yMax / yStep) * yStep; i += yStep) {
      const py = toCanvasY(i)
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(W, py); ctx.stroke()
    }

    // Axes
    ctx.strokeStyle = '#333'
    ctx.lineWidth = 1.5
    // X axis
    const yAxis = Math.max(0, Math.min(H, toCanvasY(0)))
    ctx.beginPath(); ctx.moveTo(0, yAxis); ctx.lineTo(W, yAxis); ctx.stroke()
    // X arrow
    ctx.beginPath(); ctx.moveTo(W - 6, yAxis - 4); ctx.lineTo(W, yAxis); ctx.lineTo(W - 6, yAxis + 4); ctx.stroke()
    // Y axis
    const xAxis = Math.max(0, Math.min(W, cx0))
    ctx.beginPath(); ctx.moveTo(xAxis, H); ctx.lineTo(xAxis, 0); ctx.stroke()
    // Y arrow
    ctx.beginPath(); ctx.moveTo(xAxis - 4, 6); ctx.lineTo(xAxis, 0); ctx.lineTo(xAxis + 4, 6); ctx.stroke()

    // Tick marks + numbers
    ctx.fillStyle = '#666'
    ctx.font = '9px sans-serif'
    ctx.textAlign = 'center'
    for (let i = Math.ceil(xMin); i <= Math.floor(xMax); i++) {
      if (i === 0) continue
      const px = toCanvasX(i)
      ctx.beginPath(); ctx.moveTo(px, yAxis - 3); ctx.lineTo(px, yAxis + 3); ctx.stroke()
      ctx.fillText(String(i), px, yAxis + 12)
    }
    ctx.textAlign = 'right'
    for (let i = Math.ceil(yMin / yStep) * yStep; i <= Math.floor(yMax / yStep) * yStep; i += yStep) {
      if (i === 0) continue
      const py = toCanvasY(i)
      ctx.beginPath(); ctx.moveTo(xAxis - 3, py); ctx.lineTo(xAxis + 3, py); ctx.stroke()
      ctx.fillText(String(i), xAxis - 5, py + 3)
    }

    // Plot function
    if (expr.trim()) {
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.beginPath()
      let started = false
      for (let px = 0; px < W; px++) {
        const xVal = xMin + (px / W) * (xMax - xMin)
        const yVal = evaluateExpression(expr, xVal)
        const py = toCanvasY(yVal)
        if (!isFinite(yVal) || py < -50 || py > H + 50) { started = false; continue }
        if (!started) { ctx.moveTo(px, py); started = true }
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
    }
  }, [expr, color])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onPointerDown={e => { e.stopPropagation(); if (e.target === e.currentTarget) onCancel() }}
      onKeyDown={e => e.stopPropagation()}
    >
      <div className="w-[400px] rounded-xl p-5 shadow-2xl max-h-[80vh] overflow-y-auto" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onPointerDown={e => e.stopPropagation()}>
        <h3 className="mb-2 text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Построить график</h3>
        <input
          className="mb-2 w-full rounded border px-3 py-2 font-mono text-sm focus:outline-none"
          style={{ borderColor: !isValid ? '#e53935' : 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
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
        <div className="mb-3 flex justify-center">
          <canvas ref={canvasRef} width={200} height={200} className="rounded border" style={{ borderColor: 'var(--border)', width: 200, height: 200 }} />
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
    .replace(/exp\(/g, 'Math.exp(')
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
