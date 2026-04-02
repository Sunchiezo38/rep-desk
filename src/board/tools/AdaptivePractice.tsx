import { useState, useEffect, useCallback } from 'react'
import { safeParse } from '../../shared/safeParse'

interface PracticeQuestion {
  id: string
  difficulty: number
  question: string
  answer: number
  type: 'arithmetic' | 'equation' | 'fraction'
}

interface PracticeResult {
  questionId: string
  correct: boolean
  timestamp: number
  difficulty: number
}

interface PracticeStats {
  results: PracticeResult[]
  currentDifficulty: number
  streak: number
  consecutiveCorrect: number
  consecutiveWrong: number
}

const STORAGE_KEY = 'practice_results'

function loadStats(): PracticeStats {
  const raw = localStorage.getItem(STORAGE_KEY)
  return safeParse(raw, null) ?? { results: [], currentDifficulty: 1, streak: 0, consecutiveCorrect: 0, consecutiveWrong: 0 }
}

function saveStats(stats: PracticeStats) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stats)) } catch { /* quota */ }
}

function generateQuestion(difficulty: number): PracticeQuestion {
  const id = crypto.randomUUID()
  const d = Math.max(1, Math.min(10, difficulty))

  if (d <= 3) {
    // Simple arithmetic
    const a = Math.floor(Math.random() * (d * 10)) + 1
    const b = Math.floor(Math.random() * (d * 10)) + 1
    const ops = ['+', '-', '*'] as const
    const op = ops[Math.floor(Math.random() * Math.min(d, ops.length))]
    let answer: number
    switch (op) {
      case '+': answer = a + b; break
      case '-': answer = a - b; break
      case '*': answer = a * b; break
    }
    return { id, difficulty: d, question: `${a} ${op} ${b} = ?`, answer, type: 'arithmetic' }
  } else if (d <= 6) {
    // Linear equation: ax + b = c
    const a = Math.floor(Math.random() * d) + 1
    const x = Math.floor(Math.random() * 20) - 10
    const b = Math.floor(Math.random() * 20) - 10
    const c = a * x + b
    return { id, difficulty: d, question: `${a}x + ${b} = ${c}, x = ?`, answer: x, type: 'equation' }
  } else {
    // Harder: quadratic-related or multi-step
    const a = Math.floor(Math.random() * 5) + 2
    const b = Math.floor(Math.random() * 10) + 1
    const c = Math.floor(Math.random() * 10) + 1
    const answer = a * b - c
    return { id, difficulty: d, question: `${a} * ${b} - ${c} = ?`, answer, type: 'arithmetic' }
  }
}

export function AdaptivePracticeModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const [stats, setStats] = useState<PracticeStats>(loadStats)
  const [question, setQuestion] = useState<PracticeQuestion>(() => generateQuestion(loadStats().currentDifficulty))
  const [userAnswer, setUserAnswer] = useState('')
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [showStats, setShowStats] = useState(false)

  useEffect(() => { saveStats(stats) }, [stats])

  const totalAnswered = stats.results.length
  const totalCorrect = stats.results.filter(r => r.correct).length
  const pct = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0

  const handleSubmit = useCallback(() => {
    const parsed = parseFloat(userAnswer)
    if (isNaN(parsed)) return

    const correct = parsed === question.answer
    const result: PracticeResult = {
      questionId: question.id,
      correct,
      timestamp: Date.now(),
      difficulty: question.difficulty,
    }

    setStats(prev => {
      const newConsCorrect = correct ? prev.consecutiveCorrect + 1 : 0
      const newConsWrong = correct ? 0 : prev.consecutiveWrong + 1
      let newDiff = prev.currentDifficulty
      if (newConsCorrect >= 3) newDiff = Math.min(10, prev.currentDifficulty + 1)
      if (newConsWrong >= 2) newDiff = Math.max(1, prev.currentDifficulty - 1)
      const newStreak = correct ? prev.streak + 1 : 0
      return {
        results: [...prev.results, result],
        currentDifficulty: newDiff,
        streak: newStreak,
        consecutiveCorrect: newConsCorrect >= 3 ? 0 : newConsCorrect,
        consecutiveWrong: newConsWrong >= 2 ? 0 : newConsWrong,
      }
    })

    setFeedback(correct ? 'correct' : 'wrong')
    setTimeout(() => {
      setFeedback(null)
      setUserAnswer('')
      setQuestion(generateQuestion(stats.currentDifficulty))
    }, 1200)
  }, [userAnswer, question, stats.currentDifficulty])

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="w-[420px] rounded-xl bg-white p-6 shadow-2xl max-h-[80vh] overflow-y-auto" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onClick={e => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Adaptive Practice</h2>
          <button className="text-sm text-gray-400 hover:text-gray-600" onClick={onClose}>✕</button>
        </div>

        {/* Stats bar */}
        <div className="mb-4 flex items-center gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
          <span>Level: <strong className="text-blue-600">{stats.currentDifficulty}</strong></span>
          <span>{stats.streak >= 3 ? '🔥' : ''} Streak: <strong>{stats.streak}</strong></span>
          <span>Score: <strong>{pct}%</strong> ({totalCorrect}/{totalAnswered})</span>
          <button className="ml-auto text-blue-500 underline" onClick={() => setShowStats(s => !s)}>
            {showStats ? 'Hide' : 'Stats'}
          </button>
        </div>

        {showStats ? (
          <div className="mb-4 rounded-lg p-3 text-sm" style={{ backgroundColor: 'var(--bg-secondary)' }}>
            <div className="mb-2 font-medium">Last 20 results:</div>
            <div className="flex flex-wrap gap-1">
              {stats.results.slice(-20).map((r, i) => (
                <span key={i} className={`inline-block h-5 w-5 rounded text-center text-[10px] leading-5 font-bold ${r.correct ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {r.correct ? '✓' : '✗'}
                </span>
              ))}
            </div>
            <div className="mt-2 h-2 rounded-full bg-gray-200">
              <div className="h-2 rounded-full bg-green-500 transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
        ) : null}

        {/* Question */}
        <div className="mb-4 rounded-lg p-4 text-center" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          <div className="text-2xl font-mono font-bold">{question.question}</div>
          <div className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>Difficulty: {'⭐'.repeat(question.difficulty)}</div>
        </div>

        {/* Answer input */}
        <div className="flex gap-2">
          <input
            type="number"
            className="flex-1 rounded-lg border px-3 py-2 text-center text-lg font-mono focus:border-blue-400 focus:outline-none"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
            placeholder="Answer"
            value={userAnswer}
            onChange={e => setUserAnswer(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleSubmit() }}
            autoFocus
            disabled={feedback !== null}
          />
          <button
            className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-40"
            onClick={handleSubmit}
            disabled={feedback !== null || !userAnswer}
          >
            Check
          </button>
        </div>

        {/* Feedback */}
        {feedback && (
          <div className={`mt-3 rounded-lg p-3 text-center text-sm font-medium ${feedback === 'correct' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {feedback === 'correct' ? '✓ Correct!' : `✗ Wrong. Answer: ${question.answer}`}
            {feedback === 'correct' && stats.streak >= 3 && <span className="ml-2">🔥 {stats.streak} streak!</span>}
          </div>
        )}
      </div>
    </div>
  )
}
