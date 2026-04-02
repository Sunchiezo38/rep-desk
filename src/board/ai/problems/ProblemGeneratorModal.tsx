import { useState, useEffect } from 'react'
import katex from 'katex'
import { PROBLEM_TOPICS, type Problem } from './index'

export function ProblemGeneratorModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const [topicId, setTopicId] = useState(PROBLEM_TOPICS[0].id)
  const [difficulty, setDifficulty] = useState(1)
  const [problems, setProblems] = useState<Problem[]>([])
  const [showSteps, setShowSteps] = useState<Set<number>>(new Set())

  const handleGenerate = () => {
    const topic = PROBLEM_TOPICS.find(t => t.id === topicId)!
    const generated = Array.from({ length: 5 }, () => topic.generate(difficulty))
    setProblems(generated)
    setShowSteps(new Set())
  }

  const renderLatex = (tex: string) => {
    const html = tex.replace(/\$([^$]+)\$/g, (_, t) => {
      try { return katex.renderToString(t, { throwOnError: false }) }
      catch { return t }
    })
    return <span dangerouslySetInnerHTML={{ __html: html }} />
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="max-h-[85vh] w-[500px] overflow-y-auto rounded-lg p-6 shadow-xl" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onClick={e => e.stopPropagation()}>
        <h2 className="mb-4 text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Генератор задач</h2>

        <div className="mb-3 flex gap-2">
          <select className="flex-1 rounded border px-2 py-1.5 text-sm" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }} value={topicId} onChange={e => setTopicId(e.target.value)}>
            {PROBLEM_TOPICS.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map(d => (
              <button key={d} className={`h-7 w-7 rounded text-xs ${d <= difficulty ? 'bg-yellow-400 text-white' : ''}`}
                style={d <= difficulty ? undefined : { backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-muted)' }}
                onClick={() => setDifficulty(d)}>★</button>
            ))}
          </div>
        </div>

        <button className="mb-4 w-full rounded bg-blue-500 py-2 text-sm font-medium text-white hover:bg-blue-600" onClick={handleGenerate}>
          Сгенерировать 5 задач
        </button>

        {problems.length > 0 && (
          <div className="space-y-3">
            {problems.map((p, i) => (
              <div key={i} className="rounded border p-3" style={{ borderColor: 'var(--border)' }}>
                <div className="text-sm" style={{ color: 'var(--text-primary)' }}>{renderLatex(p.problem)}</div>
                <button className="mt-1 text-xs text-blue-500 hover:underline" onClick={() => {
                  const s = new Set(showSteps)
                  s.has(i) ? s.delete(i) : s.add(i)
                  setShowSteps(s)
                }}>
                  {showSteps.has(i) ? 'Скрыть решение' : 'Показать решение'}
                </button>
                {showSteps.has(i) && (
                  <div className="mt-2 space-y-1 border-t pt-2" style={{ borderColor: 'var(--border-light)' }}>
                    {p.steps.map((step, j) => (
                      <div key={j} className="text-xs" style={{ color: 'var(--text-secondary)' }}>{renderLatex(step)}</div>
                    ))}
                    <div className="text-xs font-bold text-blue-700">{renderLatex(p.answer)}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <button className="mt-4 w-full rounded py-2 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-muted)' }} onClick={onClose}>Закрыть</button>
      </div>
    </div>
  )
}
