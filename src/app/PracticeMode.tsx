import { useState, useCallback, useEffect, useRef } from 'react'
import katex from 'katex'
import { PROBLEM_TOPICS, type Problem } from '../board/ai/problems/index'
import { safeParse } from '../shared/safeParse'

interface PracticeSession {
  topic: string
  difficulty: number
  problems: Problem[]
  currentIndex: number
  answers: { correct: boolean; timeMs: number }[]
  startedAt: number
}

function KaTeX({ latex }: { latex: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (ref.current) {
      try {
        katex.render(latex, ref.current, { throwOnError: false, displayMode: true })
      } catch {
        ref.current.textContent = latex
      }
    }
  }, [latex])
  return <span ref={ref} />
}

function StarSelector({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          onClick={() => onChange(star)}
          className={`text-xl transition-colors ${
            star <= value ? 'text-yellow-400' : 'text-[var(--color-border)]'
          } hover:text-yellow-300`}
        >
          ★
        </button>
      ))}
    </div>
  )
}

export function PracticeMode({ topic, onBack }: { topic?: string; onBack: () => void }) {
  const [session, setSession] = useState<PracticeSession | null>(null)
  const [selectedTopic, setSelectedTopic] = useState(topic || PROBLEM_TOPICS[0].id)
  const [difficulty, setDifficulty] = useState(3)
  const [userAnswer, setUserAnswer] = useState('')
  const [checked, setChecked] = useState<null | boolean>(null)
  const [showSolution, setShowSolution] = useState(false)
  const [problemStartTime, setProblemStartTime] = useState(0)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Adaptive difficulty state
  const [streak, setStreak] = useState(0)
  const [adaptiveDifficulty, setAdaptiveDifficulty] = useState(difficulty)
  const [wrongStreak, setWrongStreak] = useState(0)
  const [difficultyMessage, setDifficultyMessage] = useState<string | null>(null)

  // Timer tick
  useEffect(() => {
    if (session && checked === null) {
      timerRef.current = setInterval(() => {
        setElapsedSeconds(Math.floor((Date.now() - problemStartTime) / 1000))
      }, 1000)
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [session, checked, problemStartTime])

  const startSession = useCallback(() => {
    const topicDef = PROBLEM_TOPICS.find(t => t.id === selectedTopic)!
    const problems: Problem[] = []
    for (let i = 0; i < 10; i++) {
      problems.push(topicDef.generate(difficulty))
    }
    const now = Date.now()
    setSession({
      topic: selectedTopic,
      difficulty,
      problems,
      currentIndex: 0,
      answers: [],
      startedAt: now,
    })
    setProblemStartTime(now)
    setElapsedSeconds(0)
    setUserAnswer('')
    setChecked(null)
    setShowSolution(false)
    setStreak(0)
    setWrongStreak(0)
    setAdaptiveDifficulty(difficulty)
    setDifficultyMessage(null)
  }, [selectedTopic, difficulty])

  const handleCheck = useCallback(() => {
    if (!session) return
    const problem = session.problems[session.currentIndex]
    const timeMs = Date.now() - problemStartTime

    // Normalize answers for comparison: trim, lowercase
    const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, '')
    const isCorrect = normalize(userAnswer) === normalize(problem.answer)

    setChecked(isCorrect)
    setSession(prev => {
      if (!prev) return prev
      return {
        ...prev,
        answers: [...prev.answers, { correct: isCorrect, timeMs }],
      }
    })

    // Adaptive difficulty logic
    if (isCorrect) {
      const newStreak = streak + 1
      setStreak(newStreak)
      setWrongStreak(0)

      // 3 correct in a row → increase difficulty
      if (newStreak >= 3 && newStreak % 3 === 0 && adaptiveDifficulty < 5) {
        const newDiff = adaptiveDifficulty + 1
        setAdaptiveDifficulty(newDiff)
        setDifficultyMessage('\u{1F525} Отлично! Сложность повышена')

        // Regenerate remaining problems at new difficulty
        const topicDef = PROBLEM_TOPICS.find(t => t.id === session.topic)!
        setSession(prev => {
          if (!prev) return prev
          const newProblems = [...prev.problems]
          for (let i = prev.currentIndex + 1; i < prev.problems.length; i++) {
            newProblems[i] = topicDef.generate(newDiff)
          }
          return { ...prev, problems: newProblems }
        })
      } else {
        setDifficultyMessage(null)
      }
    } else {
      const newWrongStreak = wrongStreak + 1
      setWrongStreak(newWrongStreak)
      setStreak(0)

      // 2 wrong in a row → decrease difficulty
      if (newWrongStreak >= 2 && adaptiveDifficulty > 1) {
        const newDiff = adaptiveDifficulty - 1
        setAdaptiveDifficulty(newDiff)
        setDifficultyMessage('Сложность снижена')

        // Regenerate remaining problems at new difficulty
        const topicDef = PROBLEM_TOPICS.find(t => t.id === session.topic)!
        setSession(prev => {
          if (!prev) return prev
          const newProblems = [...prev.problems]
          for (let i = prev.currentIndex + 1; i < prev.problems.length; i++) {
            newProblems[i] = topicDef.generate(newDiff)
          }
          return { ...prev, problems: newProblems }
        })
        setWrongStreak(0)
      } else {
        setDifficultyMessage(null)
      }
    }
  }, [session, userAnswer, problemStartTime, streak, wrongStreak, adaptiveDifficulty])

  const handleNext = useCallback(() => {
    if (!session) return
    const nextIndex = session.currentIndex + 1
    if (nextIndex >= session.problems.length) {
      // Session complete - save results
      const results = session.answers
      const key = `practice_${session.topic}_results`
      const prev = safeParse(localStorage.getItem(key), [] as unknown[])
      prev.push({
        date: new Date().toISOString(),
        difficulty: session.difficulty,
        answers: results,
      })
      try { localStorage.setItem(key, JSON.stringify(prev)) } catch { /* ignore */ }
      return
    }
    setSession(prev => prev ? { ...prev, currentIndex: nextIndex } : prev)
    setUserAnswer('')
    setChecked(null)
    setShowSolution(false)
    setProblemStartTime(Date.now())
    setElapsedSeconds(0)
    setDifficultyMessage(null)
  }, [session])

  const sessionComplete = session && session.answers.length >= session.problems.length

  // --- Setup screen ---
  if (!session) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)] flex flex-col items-center justify-center p-8">
        <button onClick={onBack} className="absolute top-4 left-4 text-[var(--color-text-secondary)] hover:text-[var(--color-text)]">
          &larr; Назад
        </button>
        <h1 className="text-3xl font-bold mb-8">Режим практики</h1>

        <div className="w-full max-w-md space-y-6">
          <div>
            <label className="block text-sm text-[var(--color-text-secondary)] mb-1">Тема</label>
            <select
              value={selectedTopic}
              onChange={e => setSelectedTopic(e.target.value)}
              className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-[var(--color-text)]"
            >
              {PROBLEM_TOPICS.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-[var(--color-text-secondary)] mb-1">Сложность</label>
            <StarSelector value={difficulty} onChange={setDifficulty} />
          </div>

          <button
            onClick={startSession}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
          >
            Начать (10 задач)
          </button>
        </div>
      </div>
    )
  }

  // --- Results screen ---
  if (sessionComplete) {
    const correctCount = session.answers.filter(a => a.correct).length
    const avgTime = Math.round(session.answers.reduce((s, a) => s + a.timeMs, 0) / session.answers.length / 1000)
    const pct = Math.round((correctCount / session.answers.length) * 100)

    return (
      <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)] flex flex-col items-center justify-center p-8">
        <h1 className="text-3xl font-bold mb-6">Результаты</h1>
        <div className="w-full max-w-md space-y-4 text-center">
          <div className="text-6xl font-bold mb-2" style={{ color: pct >= 70 ? '#22c55e' : pct >= 40 ? '#eab308' : '#ef4444' }}>
            {pct}%
          </div>
          <p className="text-[var(--color-text-secondary)]">
            Правильно: {correctCount}/{session.answers.length}
          </p>
          <p className="text-[var(--color-text-secondary)]">
            Среднее время: {avgTime} сек
          </p>
          <div className="flex gap-3 justify-center mt-6">
            <button
              onClick={() => { setSession(null) }}
              className="px-6 py-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg hover:bg-[var(--color-border)] transition-colors"
            >
              Новая сессия
            </button>
            <button
              onClick={onBack}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Назад
            </button>
          </div>
        </div>
      </div>
    )
  }

  // --- Problem screen ---
  const problem = session.problems[session.currentIndex]
  const solvedCount = session.answers.length
  const progressPct = (solvedCount / session.problems.length) * 100

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)] flex flex-col p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={onBack} className="text-[var(--color-text-secondary)] hover:text-[var(--color-text)]">
          &larr; Назад
        </button>
        <span className="text-sm text-[var(--color-text-secondary)]">
          {PROBLEM_TOPICS.find(t => t.id === session.topic)?.name}
        </span>
        <span className="text-sm font-mono text-[var(--color-text-secondary)]">
          {Math.floor(elapsedSeconds / 60).toString().padStart(2, '0')}:{(elapsedSeconds % 60).toString().padStart(2, '0')}
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-[var(--color-surface)] rounded-full h-2 mb-6">
        <div
          className="bg-blue-500 h-2 rounded-full transition-all"
          style={{ width: `${progressPct}%` }}
        />
      </div>
      <p className="text-sm text-[var(--color-text-secondary)] mb-2 text-center">
        {solvedCount}/{session.problems.length} решено
      </p>

      {/* Adaptive difficulty indicator */}
      <div className="flex items-center justify-center gap-4 mb-2">
        <span className="text-xs text-[var(--color-text-secondary)]">
          Сложность: {'★'.repeat(adaptiveDifficulty)}{'☆'.repeat(5 - adaptiveDifficulty)}
        </span>
        {streak >= 3 && (
          <span className="text-sm font-semibold text-orange-400 animate-pulse">
            {streak >= 10 ? '\u{1F525}\u{1F525}\u{1F525}' : streak >= 5 ? '\u{1F525}\u{1F525}' : '\u{1F525}'} {streak} подряд!
          </span>
        )}
      </div>

      {/* Difficulty change message */}
      {difficultyMessage && (
        <p className="text-sm font-semibold text-center mb-4 text-yellow-400 animate-pulse">
          {difficultyMessage}
        </p>
      )}

      {/* Problem display */}
      <div className="flex-1 flex flex-col items-center justify-center max-w-2xl mx-auto w-full">
        <div className="bg-[var(--color-surface)] rounded-xl p-6 w-full mb-6 text-center text-xl">
          <KaTeX latex={problem.problem} />
        </div>

        {/* Answer input */}
        {checked === null ? (
          <div className="w-full flex gap-3 mb-4">
            <input
              value={userAnswer}
              onChange={e => setUserAnswer(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && userAnswer.trim()) handleCheck() }}
              placeholder="Ваш ответ..."
              className="flex-1 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg px-4 py-2 text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
            <button
              onClick={handleCheck}
              disabled={!userAnswer.trim()}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg font-semibold transition-colors"
            >
              Проверить
            </button>
          </div>
        ) : (
          <div className="w-full mb-4">
            <div className={`text-center text-lg font-semibold mb-4 ${checked ? 'text-green-400' : 'text-red-400'}`}>
              {checked ? 'Верно!' : (
                <span>
                  Неверно. Ответ: <KaTeX latex={problem.answer} />
                </span>
              )}
            </div>
          </div>
        )}

        {/* Show solution */}
        {checked !== null && (
          <div className="w-full mb-4">
            <button
              onClick={() => setShowSolution(!showSolution)}
              className="text-sm text-blue-400 hover:text-blue-300 mb-2"
            >
              {showSolution ? 'Скрыть решение' : 'Показать решение'}
            </button>
            {showSolution && problem.steps.length > 0 && (
              <div className="bg-[var(--color-surface)] rounded-lg p-4 space-y-2">
                {problem.steps.map((step, i) => (
                  <div key={i} className="text-sm">
                    <span className="text-[var(--color-text-secondary)] mr-2">{i + 1}.</span>
                    <KaTeX latex={step} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Next button */}
        {checked !== null && (
          <button
            onClick={handleNext}
            className="px-8 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
          >
            {session.currentIndex + 1 >= session.problems.length ? 'Результаты' : 'Следующая задача'}
          </button>
        )}
      </div>

      {/* Stats summary */}
      {session.answers.length > 0 && (
        <div className="flex justify-center gap-6 mt-6 text-sm text-[var(--color-text-secondary)]">
          <span>
            Правильно: {session.answers.filter(a => a.correct).length}/{session.answers.length}
            {' '}({Math.round((session.answers.filter(a => a.correct).length / session.answers.length) * 100)}%)
          </span>
          <span>
            Среднее время: {Math.round(session.answers.reduce((s, a) => s + a.timeMs, 0) / session.answers.length / 1000)} сек
          </span>
        </div>
      )}
    </div>
  )
}
