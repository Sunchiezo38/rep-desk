import { useState, useEffect } from 'react'

export interface QuizQuestion {
  id: string
  question: string
  type: 'number' | 'choice' | 'yesno' | 'free'
  options?: string[]
  correctAnswer?: string
  timeLimit: number // seconds
}

export interface QuizAnswer {
  questionId: string
  answer: string
  correct?: boolean
}

// ── Teacher: create quiz ──

export function QuizCreatorModal({
  onSend,
  onCancel,
}: {
  onSend: (quiz: QuizQuestion) => void
  onCancel: () => void
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onCancel])

  const [question, setQuestion] = useState('')
  const [type, setType] = useState<QuizQuestion['type']>('number')
  const [correctAnswer, setCorrectAnswer] = useState('')
  const [options, setOptions] = useState(['', '', '', ''])
  const [timeLimit, setTimeLimit] = useState(120)

  const handleSend = () => {
    const quiz: QuizQuestion = {
      id: crypto.randomUUID(),
      question,
      type,
      correctAnswer: correctAnswer || undefined,
      timeLimit,
      options: type === 'choice' ? options.filter(o => o.trim()) : undefined,
    }
    onSend(quiz)
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40" onClick={onCancel}>
      <div className="w-[420px] rounded-lg p-6 shadow-xl max-h-[80vh] overflow-y-auto" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onClick={e => e.stopPropagation()}>
        <h2 className="mb-4 text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Быстрый опрос</h2>

        <input
          className="mb-3 w-full rounded border px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
          value={question}
          onChange={e => setQuestion(e.target.value)}
          placeholder="Текст вопроса..."
          onKeyDown={e => e.stopPropagation()}
        />

        <div className="mb-3 flex gap-1">
          {(['number', 'choice', 'yesno', 'free'] as const).map(t => (
            <button
              key={t}
              className={`rounded px-2 py-1 text-xs ${type === t ? 'bg-blue-100 text-blue-700' : 'hover:bg-[var(--bg-hover)]'}`}
            style={type !== t ? { color: 'var(--text-muted)' } : undefined}
              onClick={() => setType(t)}
            >
              {{ number: 'Число', choice: 'Выбор', yesno: 'Да/Нет', free: 'Текст' }[t]}
            </button>
          ))}
        </div>

        {type === 'number' && (
          <input
            className="mb-3 w-full rounded border px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
            value={correctAnswer}
            onChange={e => setCorrectAnswer(e.target.value)}
            placeholder="Правильный ответ (число)"
            onKeyDown={e => e.stopPropagation()}
          />
        )}

        {type === 'choice' && (
          <div className="mb-3 space-y-1">
            {options.map((opt, i) => (
              <div key={i} className="flex gap-1">
                <input
                  type="radio"
                  name="correct"
                  checked={correctAnswer === String(i)}
                  onChange={() => setCorrectAnswer(String(i))}
                />
                <input
                  className="flex-1 rounded border px-2 py-1 text-xs focus:outline-none"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
                  value={opt}
                  onChange={e => {
                    const copy = [...options]
                    copy[i] = e.target.value
                    setOptions(copy)
                  }}
                  placeholder={`Вариант ${i + 1}`}
                  onKeyDown={e => e.stopPropagation()}
                />
              </div>
            ))}
          </div>
        )}

        <div className="mb-4 flex items-center gap-2">
          <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Время (сек):</label>
          <input
            type="number"
            className="w-20 rounded border px-2 py-1 text-xs focus:outline-none"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
            value={timeLimit}
            onChange={e => setTimeLimit(Number(e.target.value) || 120)}
            onKeyDown={e => e.stopPropagation()}
          />
        </div>

        <div className="flex gap-2">
          <button
            className="flex-1 rounded bg-blue-500 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-40"
            disabled={!question.trim()}
            onClick={handleSend}
          >
            Отправить ученику
          </button>
          <button className="rounded border px-4 py-2 text-sm hover:bg-[var(--bg-hover)]"
            style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
            onClick={onCancel}>
            Отмена
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Student: answer quiz ──

export function QuizAnswerModal({
  quiz,
  onAnswer,
}: {
  quiz: QuizQuestion
  onAnswer: (answer: string) => void
}) {
  const [answer, setAnswer] = useState('')
  const [timeLeft, setTimeLeft] = useState(quiz.timeLimit)

  useState(() => {
    const id = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(id); onAnswer(answer || '(время истекло)') }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(id)
  })

  const min = String(Math.floor(timeLeft / 60)).padStart(2, '0')
  const sec = String(timeLeft % 60).padStart(2, '0')

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50">
      <div className="w-[400px] rounded-xl p-6 shadow-2xl" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}>
        <h3 className="mb-1 text-sm font-medium text-blue-600">Вопрос от преподавателя</h3>
        <p className="mb-4 text-base font-semibold" style={{ color: 'var(--text-primary)' }}>{quiz.question}</p>

        {quiz.type === 'yesno' ? (
          <div className="mb-4 flex gap-2">
            <button className="flex-1 rounded border py-2 text-sm hover:bg-green-50" style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }} onClick={() => onAnswer('Да')}>Да</button>
            <button className="flex-1 rounded border py-2 text-sm hover:bg-red-50" style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }} onClick={() => onAnswer('Нет')}>Нет</button>
          </div>
        ) : quiz.type === 'choice' && quiz.options ? (
          <div className="mb-4 space-y-1">
            {quiz.options.map((opt, i) => (
              <button
                key={i}
                className={`w-full rounded border py-2 text-left px-3 text-sm ${answer === String(i) ? 'border-blue-400 bg-blue-50' : 'hover:bg-[var(--bg-hover)]'}`}
                style={answer !== String(i) ? { borderColor: 'var(--border)', color: 'var(--text-primary)' } : undefined}
                onClick={() => setAnswer(String(i))}
              >
                {opt}
              </button>
            ))}
          </div>
        ) : (
          <input
            className="mb-4 w-full rounded border px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
            value={answer}
            onChange={e => setAnswer(e.target.value)}
            placeholder="Ваш ответ..."
            autoFocus
            onKeyDown={e => {
              e.stopPropagation()
              if (e.key === 'Enter' && answer.trim()) onAnswer(answer.trim())
            }}
          />
        )}

        <div className="flex items-center justify-between">
          <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>{min}:{sec}</span>
          {quiz.type !== 'yesno' && (
            <button
              className="rounded bg-blue-500 px-6 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-40"
              disabled={!answer.trim()}
              onClick={() => onAnswer(answer.trim())}
            >
              Ответить
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Teacher: result display ──

export function QuizResultToast({ quiz, answer }: { quiz: QuizQuestion; answer: string }) {
  const isCorrect = quiz.correctAnswer !== undefined && answer === quiz.correctAnswer
  return (
    <div className="fixed top-16 right-4 z-[200] w-72 rounded-lg border p-4 shadow-lg" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)' }}>
      <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Ответ ученика: <strong>{answer}</strong></p>
      {quiz.correctAnswer !== undefined && (
        <p className={`mt-1 text-xs font-medium ${isCorrect ? 'text-green-600' : 'text-red-500'}`}>
          {isCorrect ? '✓ Правильно' : `✗ Неправильно (верно: ${quiz.correctAnswer})`}
        </p>
      )}
    </div>
  )
}
