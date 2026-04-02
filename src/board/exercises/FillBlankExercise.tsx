import { useState } from 'react'
import type { FillBlankConfig } from './ExerciseTypes'

export function FillBlankExercise({
  config,
  onComplete,
}: {
  config: FillBlankConfig
  onComplete: (score: number) => void
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)
  const [results, setResults] = useState<Record<string, boolean>>({})

  const handleSubmit = () => {
    const res: Record<string, boolean> = {}
    for (const blank of config.blanks) {
      const user = answers[blank.id]?.trim().toLowerCase() ?? ''
      const correct = [blank.correctAnswer, ...(blank.alternatives ?? [])].map(a => a.toLowerCase())
      res[blank.id] = correct.includes(user)
    }
    setResults(res)
    setSubmitted(true)
    onComplete(Object.values(res).filter(Boolean).length / Object.values(res).length)
  }

  // Parse text and replace ___ with inputs
  const parts = config.text.split('___')
  let blankIdx = 0

  return (
    <div className="rounded-lg border p-4" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)' }}>
      <div className="mb-3 flex flex-wrap items-center gap-1 text-sm" style={{ color: 'var(--text-primary)' }}>
        {parts.map((part, i) => {
          const blank = config.blanks[blankIdx]
          if (i < parts.length - 1 && blank) {
            const currentBlank = blank
            blankIdx++
            return (
              <span key={i}>
                {part}
                <input
                  className={`mx-1 w-16 rounded border px-1 py-0.5 text-center text-sm ${
                    submitted ? (results[currentBlank.id] ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50') : ''
                  }`}
                  style={submitted ? undefined : { borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
                  value={answers[currentBlank.id] ?? ''}
                  onChange={e => setAnswers(a => ({ ...a, [currentBlank.id]: e.target.value }))}
                  disabled={submitted}
                  onKeyDown={e => e.stopPropagation()}
                />
              </span>
            )
          }
          return <span key={i}>{part}</span>
        })}
      </div>
      {!submitted && (
        <button className="rounded bg-blue-500 px-4 py-1.5 text-xs text-white hover:bg-blue-600" onClick={handleSubmit}>
          Проверить
        </button>
      )}
      {submitted && (
        <p className={`text-xs font-medium ${Object.values(results).every(Boolean) ? 'text-green-600' : 'text-amber-600'}`}>
          Верно: {Object.values(results).filter(Boolean).length}/{Object.values(results).length}
        </p>
      )}
    </div>
  )
}
