import { useState } from 'react'
import { solveEquation, type SolveResult } from './EquationSolver'

export function EquationSolverModal({ onClose, onInsertLatex }: { onClose: () => void; onInsertLatex?: (latex: string) => void }) {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<SolveResult | null>(null)
  const [error, setError] = useState('')

  const handleSolve = () => {
    if (!input.trim()) return
    try {
      const r = solveEquation(input.trim())
      setResult(r)
      setError('')
    } catch {
      setError('Не удалось решить. Проверьте формат.')
      setResult(null)
    }
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-[480px] max-h-[80vh] overflow-y-auto rounded-xl p-6 shadow-2xl" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onClick={e => e.stopPropagation()}>
        <h2 className="mb-4 text-lg font-bold">🔢 Решатель уравнений</h2>
        <input
          className="mb-3 w-full rounded border px-3 py-2 font-mono text-sm focus:border-blue-400 focus:outline-none"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
          placeholder="Пример: 2x+3=0 или x^2-5x+6=0"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { e.stopPropagation(); if (e.key === 'Enter') handleSolve(); if (e.key === 'Escape') onClose() }}
          autoFocus
        />
        <button className="mb-4 w-full rounded-lg py-2 text-sm font-medium text-white" style={{ backgroundColor: 'var(--accent)' }} onClick={handleSolve} disabled={!input.trim()}>
          Решить
        </button>
        {error && <p className="mb-2 text-sm text-red-500">{error}</p>}
        {result && (
          <div className="rounded-lg p-4" style={{ backgroundColor: 'var(--bg-secondary)' }}>
            <div className="mb-2 text-xs font-medium uppercase" style={{ color: 'var(--text-muted)' }}>Тип: {result.type}</div>
            <div className="mb-3 text-lg font-bold" style={{ color: 'var(--accent)' }}>{result.answer}</div>
            {result.steps.length > 0 && (
              <div>
                <div className="mb-1 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Шаги:</div>
                {result.steps.map((s, i) => (
                  <div key={i} className="mb-1 text-sm" style={{ color: 'var(--text-secondary)' }}>{i + 1}. {s}</div>
                ))}
              </div>
            )}
            {onInsertLatex && (
              <button className="mt-3 rounded px-3 py-1 text-xs text-white" style={{ backgroundColor: 'var(--accent)' }}
                onClick={() => { onInsertLatex(result.answer); onClose() }}>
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
