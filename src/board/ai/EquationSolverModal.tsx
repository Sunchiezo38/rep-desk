import { useState } from 'react'
import { solveEquation, type SolveResult } from './EquationSolver'

export function EquationSolverModal({ onClose }: { onClose: () => void }) {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<SolveResult | null>(null)

  const handleSolve = () => {
    if (!input.trim()) return
    setResult(solveEquation(input))
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="w-[420px] rounded-lg bg-white p-6 shadow-xl" onClick={e => e.stopPropagation()}>
        <h2 className="mb-3 text-lg font-semibold text-gray-800">Решить уравнение</h2>

        <input
          className="mb-3 w-full rounded border border-gray-300 px-3 py-2 font-mono text-sm focus:border-blue-400 focus:outline-none"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="2x^2 - 5x + 3 = 0"
          autoFocus
          onKeyDown={e => {
            e.stopPropagation()
            if (e.key === 'Enter') handleSolve()
            if (e.key === 'Escape') onClose()
          }}
        />

        <button
          className="mb-4 w-full rounded bg-blue-500 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-40"
          disabled={!input.trim()}
          onClick={handleSolve}
        >
          Решить
        </button>

        {result && (
          <div className="rounded border border-gray-200 bg-gray-50 p-4">
            <div className="mb-2 space-y-1">
              {result.steps.map((step, i) => (
                <p key={i} className="font-mono text-sm text-gray-700">{step}</p>
              ))}
            </div>
            <p className="border-t border-gray-200 pt-2 font-mono text-sm font-bold text-blue-700">
              {result.answer}
            </p>
          </div>
        )}

        <button className="mt-3 w-full rounded py-2 text-sm text-gray-500 hover:bg-gray-100" onClick={onClose}>
          Закрыть
        </button>
      </div>
    </div>
  )
}
