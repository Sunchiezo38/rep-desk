import { useState } from 'react'
import { PROBLEM_TOPICS, type Problem } from './problems/index'

export function ProblemGeneratorModal({ onClose, onInsertLatex }: { onClose: () => void; onInsertLatex?: (text: string) => void }) {
  const [topicId, setTopicId] = useState(PROBLEM_TOPICS[0].id)
  const [difficulty, setDifficulty] = useState(3)
  const [problem, setProblem] = useState<Problem | null>(null)
  const [showAnswer, setShowAnswer] = useState(false)

  const handleGenerate = () => {
    const topic = PROBLEM_TOPICS.find(t => t.id === topicId)
    if (!topic) return
    setProblem(topic.generate(difficulty))
    setShowAnswer(false)
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-[480px] max-h-[80vh] overflow-y-auto rounded-xl p-6 shadow-2xl" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onClick={e => e.stopPropagation()}>
        <h2 className="mb-4 text-lg font-bold">🎲 Генератор задач</h2>
        <select
          className="mb-3 w-full rounded border px-3 py-2 text-sm"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
          value={topicId}
          onChange={e => setTopicId(e.target.value)}
        >
          {PROBLEM_TOPICS.map(t => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
        <div className="mb-4">
          <div className="mb-1 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Сложность:</div>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map(d => (
              <button
                key={d}
                className="text-lg"
                style={{ color: d <= difficulty ? 'var(--accent)' : 'var(--text-muted)', opacity: d <= difficulty ? 1 : 0.3 }}
                onClick={() => setDifficulty(d)}
              >
                ★
              </button>
            ))}
          </div>
        </div>
        <button className="mb-4 w-full rounded-lg py-2 text-sm font-medium text-white" style={{ backgroundColor: 'var(--accent)' }} onClick={handleGenerate}>
          Сгенерировать
        </button>
        {problem && (
          <div className="rounded-lg p-4" style={{ backgroundColor: 'var(--bg-secondary)' }}>
            <div className="mb-1 text-xs" style={{ color: 'var(--text-muted)' }}>{problem.topic} · сложность {problem.difficulty}/5</div>
            <div className="mb-3 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{problem.problem}</div>
            {problem.steps.length > 0 && (
              <div className="mb-2">
                <div className="mb-1 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Шаги:</div>
                {problem.steps.map((s, i) => (
                  <div key={i} className="text-xs" style={{ color: 'var(--text-secondary)' }}>{i + 1}. {s}</div>
                ))}
              </div>
            )}
            {!showAnswer ? (
              <button className="rounded px-3 py-1 text-xs" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }} onClick={() => setShowAnswer(true)}>
                Показать ответ
              </button>
            ) : (
              <div className="mt-2 rounded p-2 text-sm font-bold" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--accent)' }}>
                Ответ: {problem.answer}
              </div>
            )}
            {onInsertLatex && (
              <button
                className="mt-3 rounded px-3 py-1 text-xs text-white"
                style={{ backgroundColor: 'var(--accent)' }}
                onClick={() => { onInsertLatex(problem.problem); onClose() }}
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
