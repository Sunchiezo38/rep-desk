import { useState } from 'react'
import { solveEquation, solveSystem, type SolveResult } from './EquationSolver'

type Tab = 'equation' | 'system'

interface EquationSolverModalProps {
  onClose: () => void
  onInsertLatex?: (latex: string, x: number, y: number) => void
}

export function EquationSolverModal({ onClose, onInsertLatex }: EquationSolverModalProps) {
  const [tab, setTab] = useState<Tab>('equation')
  const [input, setInput] = useState('')
  const [sysInput1, setSysInput1] = useState('')
  const [sysInput2, setSysInput2] = useState('')
  const [result, setResult] = useState<SolveResult | null>(null)

  const handleSolve = () => {
    if (!input.trim()) return
    setResult(solveEquation(input))
  }

  const handleSolveSystem = () => {
    if (!sysInput1.trim() || !sysInput2.trim()) return
    setResult(solveSystem(sysInput1, sysInput2))
  }

  const handleTabChange = (newTab: Tab) => {
    setTab(newTab)
    setResult(null)
  }

  const handleInsertSystemLatex = () => {
    if (!onInsertLatex || !result || result.type !== 'system') return
    const latex = `\\begin{cases} ${sysInput1.replace(/\*/g, '\\cdot ')} \\\\ ${sysInput2.replace(/\*/g, '\\cdot ')} \\end{cases} \\Rightarrow ${result.answer}`
    onInsertLatex(latex, 0, 0)
  }

  const stopKey = (e: React.KeyboardEvent) => {
    e.stopPropagation()
    if (e.key === 'Escape') onClose()
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="w-[460px] rounded-lg p-6 shadow-xl max-h-[80vh] overflow-y-auto"
        style={{ backgroundColor: 'var(--bg-primary, #fff)', color: 'var(--text-primary, #1f2937)' }}
        onClick={e => e.stopPropagation()}
      >
        <h2
          className="mb-3 text-lg font-semibold"
          style={{ color: 'var(--text-primary, #1f2937)' }}
        >
          Решатель уравнений
        </h2>

        {/* Tabs */}
        <div
          className="mb-4 flex rounded-lg p-1"
          style={{ backgroundColor: 'var(--bg-secondary, #f3f4f6)' }}
        >
          <button
            className="flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
            style={
              tab === 'equation'
                ? { backgroundColor: 'var(--bg-primary, #fff)', color: 'var(--text-primary, #1f2937)', boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }
                : { backgroundColor: 'transparent', color: 'var(--text-secondary, #6b7280)' }
            }
            onClick={() => handleTabChange('equation')}
          >
            Уравнение
          </button>
          <button
            className="flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
            style={
              tab === 'system'
                ? { backgroundColor: 'var(--bg-primary, #fff)', color: 'var(--text-primary, #1f2937)', boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }
                : { backgroundColor: 'transparent', color: 'var(--text-secondary, #6b7280)' }
            }
            onClick={() => handleTabChange('system')}
          >
            Система уравнений
          </button>
        </div>

        {/* Tab 1: Single equation */}
        {tab === 'equation' && (
          <>
            <input
              className="mb-3 w-full rounded px-3 py-2 font-mono text-sm focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-secondary, #fff)',
                color: 'var(--text-primary, #1f2937)',
                border: '1px solid var(--border, #d1d5db)',
              }}
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="2x^2 - 5x + 3 = 0"
              autoFocus
              onKeyDown={e => {
                stopKey(e)
                if (e.key === 'Enter') handleSolve()
              }}
            />

            <button
              className="mb-4 w-full rounded bg-blue-500 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-40"
              disabled={!input.trim()}
              onClick={handleSolve}
            >
              Решить
            </button>
          </>
        )}

        {/* Tab 2: System of equations */}
        {tab === 'system' && (
          <>
            <input
              className="mb-2 w-full rounded px-3 py-2 font-mono text-sm focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-secondary, #fff)',
                color: 'var(--text-primary, #1f2937)',
                border: '1px solid var(--border, #d1d5db)',
              }}
              value={sysInput1}
              onChange={e => setSysInput1(e.target.value)}
              placeholder="2x + 3y = 5"
              autoFocus
              onKeyDown={e => {
                stopKey(e)
                if (e.key === 'Enter') handleSolveSystem()
              }}
            />
            <input
              className="mb-3 w-full rounded px-3 py-2 font-mono text-sm focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-secondary, #fff)',
                color: 'var(--text-primary, #1f2937)',
                border: '1px solid var(--border, #d1d5db)',
              }}
              value={sysInput2}
              onChange={e => setSysInput2(e.target.value)}
              placeholder="x - y = 1"
              onKeyDown={e => {
                stopKey(e)
                if (e.key === 'Enter') handleSolveSystem()
              }}
            />

            <button
              className="mb-4 w-full rounded bg-blue-500 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-40"
              disabled={!sysInput1.trim() || !sysInput2.trim()}
              onClick={handleSolveSystem}
            >
              Решить
            </button>
          </>
        )}

        {/* Result display */}
        {result && (
          <div
            className="rounded p-4"
            style={{
              backgroundColor: 'var(--bg-secondary, #f9fafb)',
              border: '1px solid var(--border, #e5e7eb)',
            }}
          >
            <div className="mb-2 space-y-1">
              {result.steps.map((step, i) => (
                <p
                  key={i}
                  className="font-mono text-sm"
                  style={{ color: 'var(--text-secondary, #374151)' }}
                >
                  {step || '\u00A0'}
                </p>
              ))}
            </div>
            <p
              className="font-mono text-sm font-bold"
              style={{
                borderTop: '1px solid var(--border, #e5e7eb)',
                paddingTop: '0.5rem',
                color: '#3b82f6',
              }}
            >
              {result.answer}
            </p>

            {/* Insert to board button for system tab */}
            {tab === 'system' && result.type === 'system' && onInsertLatex && result.answer !== '?' && (
              <button
                className="mt-3 w-full rounded bg-green-500 py-2 text-sm font-medium text-white hover:bg-green-600"
                onClick={handleInsertSystemLatex}
              >
                Вставить на доску
              </button>
            )}
          </div>
        )}

        <button
          className="mt-3 w-full rounded py-2 text-sm hover:opacity-80"
          style={{ color: 'var(--text-secondary, #6b7280)' }}
          onClick={onClose}
        >
          Закрыть
        </button>
      </div>
    </div>
  )
}
