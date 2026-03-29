import { useState } from 'react'

type Tab = 'numbers' | 'greek' | 'symbols' | 'latex'

const TABS: { id: Tab; label: string }[] = [
  { id: 'numbers', label: '123' },
  { id: 'greek', label: 'αβγ' },
  { id: 'symbols', label: '±∞' },
  { id: 'latex', label: 'LaTeX' },
]

const KEYS: Record<Tab, string[]> = {
  numbers: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '+', '-', '×', '÷', '=', '≠', '(', ')'],
  greek: ['α', 'β', 'γ', 'δ', 'ε', 'θ', 'λ', 'μ', 'π', 'σ', 'φ', 'ω', 'Δ', 'Σ', 'Ω', 'Φ'],
  symbols: ['√', '²', '³', 'ⁿ', '∞', '°', '≤', '≥', '±', '∈', '∉', '⊂', '∪', '∩', '→', '⇒'],
  latex: ['\\frac{}{}', '\\sqrt{}', '\\int', '\\sum', '\\lim', '\\to', '\\infty', '\\sin', '\\cos', '\\tan', '\\log', '\\ln', '\\begin{cases}', '\\begin{pmatrix}'],
}

export function MathKeyboard({
  onInsert,
  isLatex,
}: {
  onInsert: (text: string) => void
  isLatex?: boolean
}) {
  const [tab, setTab] = useState<Tab>(isLatex ? 'latex' : 'numbers')

  return (
    <div className="border-t border-gray-200 bg-white px-3 py-2">
      <div className="mb-1.5 flex gap-1">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`rounded px-2 py-0.5 text-xs transition-colors ${
              tab === t.id ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'
            }`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1">
        {KEYS[tab].map(k => (
          <button
            key={k}
            className="rounded border border-gray-200 bg-gray-50 px-2 py-1 font-mono text-xs text-gray-700 hover:bg-gray-100"
            onClick={() => onInsert(k)}
            title={k}
          >
            {k.length > 10 ? k.slice(0, 8) + '…' : k}
          </button>
        ))}
      </div>
    </div>
  )
}
