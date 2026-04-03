import { useState } from 'react'
import katex from 'katex'

interface FractionModalProps {
  onInsert: (latex: string) => void
  onCancel: () => void
}

function PieChart({ numerator, denominator }: { numerator: number; denominator: number }) {
  if (denominator <= 0) return null
  const n = Math.min(Math.max(0, numerator), denominator)
  const slices: JSX.Element[] = []
  for (let i = 0; i < denominator; i++) {
    const startAngle = (i / denominator) * 2 * Math.PI - Math.PI / 2
    const endAngle = ((i + 1) / denominator) * 2 * Math.PI - Math.PI / 2
    const x1 = 50 + 40 * Math.cos(startAngle)
    const y1 = 50 + 40 * Math.sin(startAngle)
    const x2 = 50 + 40 * Math.cos(endAngle)
    const y2 = 50 + 40 * Math.sin(endAngle)
    const largeArc = (endAngle - startAngle) > Math.PI ? 1 : 0
    const d = `M50,50 L${x1},${y1} A40,40 0 ${largeArc},1 ${x2},${y2} Z`
    slices.push(
      <path
        key={i}
        d={d}
        fill={i < n ? '#3b82f6' : '#e5e7eb'}
        stroke="#fff"
        strokeWidth={1}
      />
    )
  }
  return (
    <svg viewBox="0 0 100 100" width={100} height={100}>
      {slices}
      <circle cx={50} cy={50} r={40} fill="none" stroke="#94a3b8" strokeWidth={1} />
    </svg>
  )
}

function BarChart({ numerator, denominator }: { numerator: number; denominator: number }) {
  if (denominator <= 0) return null
  const n = Math.min(Math.max(0, numerator), denominator)
  const barWidth = Math.max(2, Math.floor(200 / denominator))
  return (
    <svg viewBox={`0 0 ${barWidth * denominator + 2} 32`} width={Math.min(200, barWidth * denominator + 2)} height={32}>
      {Array.from({ length: denominator }, (_, i) => (
        <rect
          key={i}
          x={i * barWidth + 1}
          y={1}
          width={barWidth - 1}
          height={30}
          fill={i < n ? '#3b82f6' : '#e5e7eb'}
          stroke="#94a3b8"
          strokeWidth={0.5}
          rx={1}
        />
      ))}
    </svg>
  )
}

export function FractionModal({ onInsert, onCancel }: FractionModalProps) {
  const [numerator, setNumerator] = useState(1)
  const [denominator, setDenominator] = useState(4)

  const latexStr = `\\frac{${numerator}}{${denominator}}`
  let previewHtml = ''
  try {
    previewHtml = katex.renderToString(latexStr, { throwOnError: false, displayMode: true })
  } catch {
    previewHtml = '<span style="color:#e53935">Error</span>'
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onPointerDown={e => { e.stopPropagation(); if (e.target === e.currentTarget) onCancel() }}
      onKeyDown={e => e.stopPropagation()}
    >
      <div
        className="w-full max-w-sm rounded-xl p-5 shadow-2xl"
        style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
        onPointerDown={e => e.stopPropagation()}
      >
        <h3 className="mb-3 text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
          Визуализация дроби
        </h3>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex flex-col items-center gap-1">
            <label className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Числитель</label>
            <input
              type="number"
              min={0}
              max={99}
              value={numerator}
              onChange={e => setNumerator(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-16 rounded border px-2 py-1 text-center text-sm focus:border-blue-400 focus:outline-none"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
            />
          </div>
          <span className="text-lg font-bold" style={{ color: 'var(--text-muted)' }}>/</span>
          <div className="flex flex-col items-center gap-1">
            <label className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Знаменатель</label>
            <input
              type="number"
              min={1}
              max={99}
              value={denominator}
              onChange={e => setDenominator(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-16 rounded border px-2 py-1 text-center text-sm focus:border-blue-400 focus:outline-none"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
            />
          </div>
        </div>

        <div className="flex items-center justify-center gap-4 mb-3">
          <PieChart numerator={numerator} denominator={denominator} />
          <BarChart numerator={numerator} denominator={denominator} />
        </div>

        <div
          className="mb-3 flex min-h-10 items-center justify-center overflow-auto rounded border p-2"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)' }}
          dangerouslySetInnerHTML={{ __html: previewHtml }}
        />

        <div className="flex justify-end gap-2">
          <button
            className="rounded px-3 py-1.5 text-sm hover:bg-[var(--bg-hover)]"
            style={{ color: 'var(--text-secondary)' }}
            onClick={onCancel}
          >
            Отмена
          </button>
          <button
            className="rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors"
            style={{ backgroundColor: 'var(--accent)' }}
            onClick={() => onInsert(latexStr)}
          >
            Вставить
          </button>
        </div>
      </div>
    </div>
  )
}
