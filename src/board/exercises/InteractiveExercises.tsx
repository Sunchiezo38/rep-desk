import React, { useState, useMemo, useCallback, useEffect } from 'react'
import type {
  MultipleChoiceConfig,
  MatchPairsConfig,
  SortOrderConfig,
  TrueFalseConfig,
  ExerciseConfig,
} from './ExerciseTypes'

// ══════════════════════════════════════
// Helpers
// ══════════════════════════════════════

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ══════════════════════════════════════
// 1. MultipleChoiceExercise
// ══════════════════════════════════════

export function MultipleChoiceExercise({
  config,
  onComplete,
}: {
  config: MultipleChoiceConfig
  onComplete: (score: number) => void
}) {
  const [selected, setSelected] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = () => {
    if (selected === null) return
    setSubmitted(true)
    onComplete(selected === config.correctIndex ? 1 : 0)
  }

  return (
    <div className="rounded-lg border p-4" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)' }}>
      <p className="mb-3 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
        {config.question}
      </p>
      <div className="mb-3 flex flex-col gap-2">
        {config.options.map((opt, i) => {
          let optClass =
            'flex cursor-pointer items-center gap-2 rounded border px-3 py-2 text-sm transition-colors'

          if (submitted) {
            if (i === config.correctIndex) {
              optClass += ' border-green-500 bg-green-50 text-green-800'
            } else if (i === selected) {
              optClass += ' border-red-500 bg-red-50 text-red-800'
            } else {
              optClass += ''
            }
          } else if (i === selected) {
            optClass += ' border-blue-500 bg-blue-50 text-blue-800'
          } else {
            optClass += ' hover:border-blue-300 hover:bg-blue-50/50'
          }

          const isSubmittedInactive = submitted && i !== config.correctIndex && i !== selected
          const optStyle = isSubmittedInactive
            ? { borderColor: 'var(--border)', color: 'var(--text-muted)' }
            : (!submitted && i !== selected)
            ? { borderColor: 'var(--border)', color: 'var(--text-primary)' }
            : undefined
          return (
            <label key={i} className={optClass} style={optStyle}>
              <input
                type="radio"
                name="mc-option"
                className="accent-blue-500"
                checked={selected === i}
                onChange={() => !submitted && setSelected(i)}
                disabled={submitted}
              />
              <span>{opt}</span>
            </label>
          )
        })}
      </div>

      {!submitted && (
        <button
          className="rounded bg-blue-500 px-4 py-1.5 text-xs text-white hover:bg-blue-600 disabled:opacity-40"
          onClick={handleSubmit}
          disabled={selected === null}
        >
          Проверить
        </button>
      )}

      {submitted && (
        <p
          className={`text-xs font-medium ${
            selected === config.correctIndex
              ? 'text-green-600'
              : 'text-red-600'
          }`}
        >
          {selected === config.correctIndex
            ? 'Правильно!'
            : `Неверно. Правильный ответ: ${config.options[config.correctIndex]}`}
        </p>
      )}
    </div>
  )
}

// ══════════════════════════════════════
// 2. MatchPairsExercise
// ══════════════════════════════════════

export function MatchPairsExercise({
  config,
  onComplete,
}: {
  config: MatchPairsConfig
  onComplete: (score: number) => void
}) {
  const shuffledRight = useMemo(() => {
    const indices = config.right.map((_, i) => i)
    return shuffle(indices)
  }, [config.right])

  const [selectedLeft, setSelectedLeft] = useState<number | null>(null)
  const [pairs, setPairs] = useState<Record<number, number>>({}) // leftIdx -> rightIdx
  const [submitted, setSubmitted] = useState(false)
  const [results, setResults] = useState<Record<number, boolean>>({})

  const pairedRightIndices = new Set(Object.values(pairs))

  const handleLeftClick = (i: number) => {
    if (submitted) return
    setSelectedLeft(selectedLeft === i ? null : i)
  }

  const handleRightClick = (rightIdx: number) => {
    if (submitted || selectedLeft === null) return
    // If this right item is already paired, remove old pair
    const newPairs = { ...pairs }
    for (const [k, v] of Object.entries(newPairs)) {
      if (v === rightIdx) delete newPairs[Number(k)]
    }
    newPairs[selectedLeft] = rightIdx
    setPairs(newPairs)
    setSelectedLeft(null)
  }

  const removePair = (leftIdx: number) => {
    if (submitted) return
    const newPairs = { ...pairs }
    delete newPairs[leftIdx]
    setPairs(newPairs)
  }

  const handleSubmit = () => {
    const res: Record<number, boolean> = {}
    for (let i = 0; i < config.left.length; i++) {
      const userRight = pairs[i]
      res[i] = userRight === config.correctPairs[i]
    }
    setResults(res)
    setSubmitted(true)
    const correct = Object.values(res).filter(Boolean).length
    onComplete(correct / config.left.length)
  }

  const allPaired = Object.keys(pairs).length === config.left.length

  return (
    <div className="rounded-lg border p-4" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)' }}>
      <p className="mb-3 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
        Соедините пары
      </p>

      <div className="mb-3 flex gap-6">
        {/* Left column */}
        <div className="flex flex-1 flex-col gap-2">
          {config.left.map((item, i) => {
            let cls =
              'cursor-pointer rounded border px-3 py-2 text-xs transition-colors'
            if (submitted) {
              cls += results[i]
                ? ' border-green-500 bg-green-50'
                : ' border-red-500 bg-red-50'
            } else if (selectedLeft === i) {
              cls += ' border-blue-500 bg-blue-50'
            } else if (pairs[i] !== undefined) {
              cls += ' border-blue-300 bg-blue-50/50'
            } else {
              cls += ' hover:border-blue-300'
            }
            const leftItemStyle = (!submitted && selectedLeft !== i && pairs[i] === undefined) ? { borderColor: 'var(--border)', color: 'var(--text-primary)' } : undefined
            return (
              <div key={i} className="flex items-center gap-1">
                <div
                  className={cls}
                  onClick={() => handleLeftClick(i)}
                  style={{ flex: 1, ...leftItemStyle }}
                >
                  <span style={{ color: 'var(--text-primary)' }}>{item}</span>
                </div>
                {pairs[i] !== undefined && !submitted && (
                  <button
                    className="text-xs hover:text-red-500"
                    style={{ color: 'var(--text-muted)' }}
                    onClick={() => removePair(i)}
                    title="Удалить связь"
                  >
                    &times;
                  </button>
                )}
              </div>
            )
          })}
        </div>

        {/* Connection indicators */}
        <div className="flex flex-col justify-center gap-2">
          {config.left.map((_, i) => (
            <div key={i} className="flex h-8 items-center justify-center text-xs" style={{ color: 'var(--text-muted)' }}>
              {pairs[i] !== undefined ? '—' : ''}
            </div>
          ))}
        </div>

        {/* Right column */}
        <div className="flex flex-1 flex-col gap-2">
          {shuffledRight.map((rightIdx) => {
            const isPaired = pairedRightIndices.has(rightIdx)
            let cls =
              'cursor-pointer rounded border px-3 py-2 text-xs transition-colors'
            let rightItemStyle: React.CSSProperties | undefined
            if (submitted) {
              // Find which left item is paired with this right
              const leftForThis = Object.entries(pairs).find(
                ([, v]) => v === rightIdx,
              )
              if (leftForThis) {
                cls += results[Number(leftForThis[0])]
                  ? ' border-green-500 bg-green-50'
                  : ' border-red-500 bg-red-50'
              } else {
                rightItemStyle = { borderColor: 'var(--border)', color: 'var(--text-muted)' }
              }
            } else if (isPaired) {
              cls += ' border-blue-300 bg-blue-50/50'
            } else {
              cls += ' hover:border-blue-300'
              rightItemStyle = { borderColor: 'var(--border)', color: 'var(--text-primary)' }
            }
            return (
              <div
                key={rightIdx}
                className={cls}
                style={rightItemStyle}
                onClick={() => handleRightClick(rightIdx)}
              >
                <span style={{ color: 'inherit' }}>
                  {config.right[rightIdx]}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Pair summary */}
      {Object.keys(pairs).length > 0 && !submitted && (
        <div className="mb-3 flex flex-wrap gap-1">
          {Object.entries(pairs).map(([leftIdx, rightIdx]) => (
            <span
              key={leftIdx}
              className="inline-flex items-center gap-1 rounded bg-blue-100 px-2 py-0.5 text-xs text-blue-700"
            >
              {config.left[Number(leftIdx)]} &rarr; {config.right[rightIdx]}
            </span>
          ))}
        </div>
      )}

      {!submitted && (
        <button
          className="rounded bg-blue-500 px-4 py-1.5 text-xs text-white hover:bg-blue-600 disabled:opacity-40"
          onClick={handleSubmit}
          disabled={!allPaired}
        >
          Проверить
        </button>
      )}

      {submitted && (
        <p
          className={`text-xs font-medium ${
            Object.values(results).every(Boolean)
              ? 'text-green-600'
              : 'text-amber-600'
          }`}
        >
          Верно: {Object.values(results).filter(Boolean).length}/{config.left.length}
        </p>
      )}
    </div>
  )
}

// ══════════════════════════════════════
// 3. SortOrderExercise
// ══════════════════════════════════════

export function SortOrderExercise({
  config,
  onComplete,
}: {
  config: SortOrderConfig
  onComplete: (score: number) => void
}) {
  const [items, setItems] = useState<number[]>(() => {
    const indices = config.items.map((_, i) => i)
    return shuffle(indices)
  })
  const [submitted, setSubmitted] = useState(false)
  const [results, setResults] = useState<boolean[]>([])

  const moveUp = (idx: number) => {
    if (submitted || idx === 0) return
    const next = [...items]
    ;[next[idx - 1], next[idx]] = [next[idx], next[idx - 1]]
    setItems(next)
  }

  const moveDown = (idx: number) => {
    if (submitted || idx === items.length - 1) return
    const next = [...items]
    ;[next[idx], next[idx + 1]] = [next[idx + 1], next[idx]]
    setItems(next)
  }

  const handleSubmit = () => {
    const res = items.map((itemIdx, pos) => itemIdx === config.correctOrder[pos])
    setResults(res)
    setSubmitted(true)
    onComplete(res.filter(Boolean).length / res.length)
  }

  return (
    <div className="rounded-lg border p-4" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)' }}>
      <p className="mb-3 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
        Расположите в правильном порядке
      </p>
      <div className="mb-3 flex flex-col gap-1">
        {items.map((itemIdx, pos) => {
          let cls =
            'flex items-center gap-2 rounded border px-3 py-2 text-xs transition-colors'
          let sortItemStyle: React.CSSProperties | undefined
          if (submitted) {
            cls += results[pos]
              ? ' border-green-500 bg-green-50'
              : ' border-red-500 bg-red-50'
          } else {
            sortItemStyle = { borderColor: 'var(--border)' }
          }

          return (
            <div key={itemIdx} className={cls} style={sortItemStyle}>
              <span className="mr-1 w-5 text-center text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                {pos + 1}.
              </span>
              <span className="flex-1" style={{ color: 'var(--text-primary)' }}>
                {config.items[itemIdx]}
              </span>
              {!submitted && (
                <span className="flex gap-0.5">
                  <button
                    className="rounded px-1.5 py-0.5 text-xs hover:bg-[var(--bg-hover)] disabled:opacity-30"
                    style={{ color: 'var(--text-muted)' }}
                    onClick={() => moveUp(pos)}
                    disabled={pos === 0}
                    title="Вверх"
                  >
                    &#9650;
                  </button>
                  <button
                    className="rounded px-1.5 py-0.5 text-xs hover:bg-[var(--bg-hover)] disabled:opacity-30"
                    style={{ color: 'var(--text-muted)' }}
                    onClick={() => moveDown(pos)}
                    disabled={pos === items.length - 1}
                    title="Вниз"
                  >
                    &#9660;
                  </button>
                </span>
              )}
            </div>
          )
        })}
      </div>

      {!submitted && (
        <button
          className="rounded bg-blue-500 px-4 py-1.5 text-xs text-white hover:bg-blue-600"
          onClick={handleSubmit}
        >
          Проверить
        </button>
      )}

      {submitted && (
        <p
          className={`text-xs font-medium ${
            results.every(Boolean)
              ? 'text-green-600'
              : 'text-amber-600'
          }`}
        >
          Верно: {results.filter(Boolean).length}/{results.length}
        </p>
      )}
    </div>
  )
}

// ══════════════════════════════════════
// 4. TrueFalseExercise
// ══════════════════════════════════════

export function TrueFalseExercise({
  config,
  onComplete,
}: {
  config: TrueFalseConfig
  onComplete: (score: number) => void
}) {
  const [answers, setAnswers] = useState<Record<number, boolean | null>>({})
  const [submitted, setSubmitted] = useState(false)
  const [results, setResults] = useState<Record<number, boolean>>({})

  const toggleAnswer = (idx: number, value: boolean) => {
    if (submitted) return
    setAnswers((a) => ({ ...a, [idx]: a[idx] === value ? null : value }))
  }

  const allAnswered = config.statements.every((_, i) => answers[i] !== undefined && answers[i] !== null)

  const handleSubmit = () => {
    if (!allAnswered) return
    const res: Record<number, boolean> = {}
    config.statements.forEach((st, i) => {
      res[i] = answers[i] === st.correct
    })
    setResults(res)
    setSubmitted(true)
    const correct = Object.values(res).filter(Boolean).length
    onComplete(correct / config.statements.length)
  }

  return (
    <div className="rounded-lg border p-4" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)' }}>
      <p className="mb-3 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
        Верно или неверно?
      </p>
      <div className="mb-3 flex flex-col gap-2">
        {config.statements.map((st, i) => {
          let rowCls = 'flex items-center gap-2 rounded border px-3 py-2 text-xs'
          let rowStyle: React.CSSProperties | undefined
          if (submitted) {
            rowCls += results[i]
              ? ' border-green-500 bg-green-50'
              : ' border-red-500 bg-red-50'
          } else {
            rowStyle = { borderColor: 'var(--border)' }
          }

          const trueActive = answers[i] === true
          const falseActive = answers[i] === false

          const inactiveToggleStyle = { backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }
          return (
            <div key={i} className={rowCls} style={rowStyle}>
              <span className="flex-1" style={{ color: 'var(--text-primary)' }}>
                {st.text}
              </span>
              <button
                className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                  trueActive
                    ? submitted
                      ? results[i]
                        ? 'bg-green-500 text-white'
                        : 'bg-red-500 text-white'
                      : 'bg-blue-500 text-white'
                    : 'hover:opacity-80'
                }`}
                style={trueActive ? undefined : inactiveToggleStyle}
                onClick={() => toggleAnswer(i, true)}
                disabled={submitted}
              >
                &#10003;
              </button>
              <button
                className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                  falseActive
                    ? submitted
                      ? results[i]
                        ? 'bg-green-500 text-white'
                        : 'bg-red-500 text-white'
                      : 'bg-blue-500 text-white'
                    : 'hover:opacity-80'
                }`}
                style={falseActive ? undefined : inactiveToggleStyle}
                onClick={() => toggleAnswer(i, false)}
                disabled={submitted}
              >
                &#10007;
              </button>
            </div>
          )
        })}
      </div>

      {!submitted && (
        <button
          className="rounded bg-blue-500 px-4 py-1.5 text-xs text-white hover:bg-blue-600 disabled:opacity-40"
          onClick={handleSubmit}
          disabled={!allAnswered}
        >
          Проверить
        </button>
      )}

      {submitted && (
        <p
          className={`text-xs font-medium ${
            Object.values(results).every(Boolean)
              ? 'text-green-600'
              : 'text-amber-600'
          }`}
        >
          Верно: {Object.values(results).filter(Boolean).length}/{config.statements.length}
        </p>
      )}
    </div>
  )
}

// ══════════════════════════════════════
// 5. ExerciseBuilderModal
// ══════════════════════════════════════

type BuilderExerciseType = ExerciseConfig['type']

const TYPE_LABELS: Record<BuilderExerciseType, { label: string; icon: string }> = {
  fill_blank: { label: 'Заполни пропуски', icon: '___' },
  multiple_choice: { label: 'Выбор ответа', icon: '(A)' },
  match_pairs: { label: 'Соедини пары', icon: '<>' },
  sort_order: { label: 'Порядок', icon: '123' },
  true_false: { label: 'Верно / Неверно', icon: 'V/X' },
}

export function ExerciseBuilderModal({
  onClose,
  onCreate,
}: {
  onClose: () => void
  onCreate: (config: ExerciseConfig) => void
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [selectedType, setSelectedType] = useState<BuilderExerciseType | null>(null)

  // --- Multiple choice state ---
  const [mcQuestion, setMcQuestion] = useState('')
  const [mcOptions, setMcOptions] = useState(['', '', '', ''])
  const [mcCorrect, setMcCorrect] = useState(0)

  // --- Match pairs state ---
  const [mpLeft, setMpLeft] = useState(['', ''])
  const [mpRight, setMpRight] = useState(['', ''])

  // --- Sort order state ---
  const [soItems, setSoItems] = useState(['', ''])

  // --- True/false state ---
  const [tfStatements, setTfStatements] = useState<{ text: string; correct: boolean }[]>([
    { text: '', correct: true },
    { text: '', correct: true },
  ])

  // --- Fill blank state ---
  const [fbText, setFbText] = useState('')
  const [fbAnswers, setFbAnswers] = useState<string[]>([''])

  const handleSelectType = (t: BuilderExerciseType) => {
    setSelectedType(t)
    setStep(2)
  }

  const canPreview = useCallback((): boolean => {
    switch (selectedType) {
      case 'multiple_choice':
        return mcQuestion.trim() !== '' && mcOptions.every((o) => o.trim() !== '')
      case 'match_pairs':
        return mpLeft.every((l) => l.trim() !== '') && mpRight.every((r) => r.trim() !== '')
      case 'sort_order':
        return soItems.every((s) => s.trim() !== '')
      case 'true_false':
        return tfStatements.every((s) => s.text.trim() !== '')
      case 'fill_blank':
        return fbText.includes('___') && fbAnswers.every((a) => a.trim() !== '')
      default:
        return false
    }
  }, [selectedType, mcQuestion, mcOptions, mpLeft, mpRight, soItems, tfStatements, fbText, fbAnswers])

  const buildConfig = useCallback((): ExerciseConfig | null => {
    switch (selectedType) {
      case 'multiple_choice':
        return {
          type: 'multiple_choice',
          question: mcQuestion,
          options: mcOptions,
          correctIndex: mcCorrect,
        }
      case 'match_pairs':
        return {
          type: 'match_pairs',
          left: mpLeft,
          right: mpRight,
          correctPairs: mpRight.map((_, i) => i),
        }
      case 'sort_order':
        return {
          type: 'sort_order',
          items: soItems,
          correctOrder: soItems.map((_, i) => i),
        }
      case 'true_false':
        return {
          type: 'true_false',
          statements: tfStatements,
        }
      case 'fill_blank': {
        const blankCount = (fbText.match(/___/g) ?? []).length
        const blanks = Array.from({ length: blankCount }, (_, i) => ({
          id: `b${i}`,
          correctAnswer: fbAnswers[i] ?? '',
        }))
        return {
          type: 'fill_blank',
          text: fbText,
          blanks,
        }
      }
      default:
        return null
    }
  }, [selectedType, mcQuestion, mcOptions, mcCorrect, mpLeft, mpRight, soItems, tfStatements, fbText, fbAnswers])

  const handleCreate = () => {
    const config = buildConfig()
    if (config) onCreate(config)
  }

  // --- Renderers for step 2 ---

  const formInputStyle = { borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }

  const renderMultipleChoiceForm = () => (
    <div className="flex flex-col gap-3">
      <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Вопрос</label>
      <input
        className="rounded border px-3 py-2 text-sm focus:outline-none"
        style={formInputStyle}
        value={mcQuestion}
        onChange={(e) => setMcQuestion(e.target.value)}
        placeholder="Введите вопрос..."
        onKeyDown={(e) => e.stopPropagation()}
      />
      <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
        Варианты ответа
      </label>
      {mcOptions.map((opt, i) => (
        <div key={i} className="flex items-center gap-2">
          <input
            type="radio"
            name="builder-mc-correct"
            checked={mcCorrect === i}
            onChange={() => setMcCorrect(i)}
            className="accent-green-500"
            title="Отметить как правильный"
          />
          <input
            className="flex-1 rounded border px-3 py-1.5 text-sm focus:outline-none"
            style={formInputStyle}
            value={opt}
            onChange={(e) => {
              const next = [...mcOptions]
              next[i] = e.target.value
              setMcOptions(next)
            }}
            placeholder={`Вариант ${i + 1}`}
            onKeyDown={(e) => e.stopPropagation()}
          />
        </div>
      ))}
    </div>
  )

  const renderMatchPairsForm = () => (
    <div className="flex flex-col gap-3">
      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
        Введите соответствующие пары. Левый элемент[i] соединяется с правым[i].
      </p>
      {mpLeft.map((_, i) => (
        <div key={i} className="flex items-center gap-2">
          <input
            className="flex-1 rounded border px-3 py-1.5 text-sm focus:outline-none"
            style={formInputStyle}
            value={mpLeft[i]}
            onChange={(e) => {
              const next = [...mpLeft]
              next[i] = e.target.value
              setMpLeft(next)
            }}
            placeholder={`Левый ${i + 1}`}
            onKeyDown={(e) => e.stopPropagation()}
          />
          <span style={{ color: 'var(--text-muted)' }}>&rarr;</span>
          <input
            className="flex-1 rounded border px-3 py-1.5 text-sm focus:outline-none"
            style={formInputStyle}
            value={mpRight[i]}
            onChange={(e) => {
              const next = [...mpRight]
              next[i] = e.target.value
              setMpRight(next)
            }}
            placeholder={`Правый ${i + 1}`}
            onKeyDown={(e) => e.stopPropagation()}
          />
          {mpLeft.length > 2 && (
            <button
              className="text-xs text-red-400 hover:text-red-600"
              onClick={() => {
                setMpLeft(mpLeft.filter((_, j) => j !== i))
                setMpRight(mpRight.filter((_, j) => j !== i))
              }}
            >
              &times;
            </button>
          )}
        </div>
      ))}
      <button
        className="self-start rounded border border-dashed px-3 py-1 text-xs hover:border-blue-400 hover:text-blue-500"
        style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
        onClick={() => {
          setMpLeft([...mpLeft, ''])
          setMpRight([...mpRight, ''])
        }}
      >
        + Добавить пару
      </button>
    </div>
  )

  const renderSortOrderForm = () => (
    <div className="flex flex-col gap-3">
      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
        Введите элементы в правильном порядке. При показе они будут перемешаны.
      </p>
      {soItems.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-5 text-center text-xs font-medium" style={{ color: 'var(--text-muted)' }}>{i + 1}.</span>
          <input
            className="flex-1 rounded border px-3 py-1.5 text-sm focus:outline-none"
            style={formInputStyle}
            value={item}
            onChange={(e) => {
              const next = [...soItems]
              next[i] = e.target.value
              setSoItems(next)
            }}
            placeholder={`Элемент ${i + 1}`}
            onKeyDown={(e) => e.stopPropagation()}
          />
          {soItems.length > 2 && (
            <button
              className="text-xs text-red-400 hover:text-red-600"
              onClick={() => setSoItems(soItems.filter((_, j) => j !== i))}
            >
              &times;
            </button>
          )}
        </div>
      ))}
      <button
        className="self-start rounded border border-dashed px-3 py-1 text-xs hover:border-blue-400 hover:text-blue-500"
        style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
        onClick={() => setSoItems([...soItems, ''])}
      >
        + Добавить элемент
      </button>
    </div>
  )

  const renderTrueFalseForm = () => (
    <div className="flex flex-col gap-3">
      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
        Введите утверждения и отметьте, верны ли они.
      </p>
      {tfStatements.map((st, i) => (
        <div key={i} className="flex items-center gap-2">
          <input
            className="flex-1 rounded border px-3 py-1.5 text-sm focus:outline-none"
            style={formInputStyle}
            value={st.text}
            onChange={(e) => {
              const next = [...tfStatements]
              next[i] = { ...next[i], text: e.target.value }
              setTfStatements(next)
            }}
            placeholder={`Утверждение ${i + 1}`}
            onKeyDown={(e) => e.stopPropagation()}
          />
          <label className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <input
              type="checkbox"
              checked={st.correct}
              onChange={() => {
                const next = [...tfStatements]
                next[i] = { ...next[i], correct: !next[i].correct }
                setTfStatements(next)
              }}
              className="accent-green-500"
            />
            Верно
          </label>
          {tfStatements.length > 2 && (
            <button
              className="text-xs text-red-400 hover:text-red-600"
              onClick={() => setTfStatements(tfStatements.filter((_, j) => j !== i))}
            >
              &times;
            </button>
          )}
        </div>
      ))}
      <button
        className="self-start rounded border border-dashed px-3 py-1 text-xs hover:border-blue-400 hover:text-blue-500"
        style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
        onClick={() => setTfStatements([...tfStatements, { text: '', correct: true }])}
      >
        + Добавить утверждение
      </button>
    </div>
  )

  const renderFillBlankForm = () => {
    const blankCount = (fbText.match(/___/g) ?? []).length
    return (
      <div className="flex flex-col gap-3">
        <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
          Текст с пропусками (используйте ___ для пропусков)
        </label>
        <textarea
          className="rounded border px-3 py-2 text-sm focus:outline-none"
          style={formInputStyle}
          rows={3}
          value={fbText}
          onChange={(e) => {
            setFbText(e.target.value)
            const count = (e.target.value.match(/___/g) ?? []).length
            setFbAnswers((prev) => {
              const next = Array.from({ length: count }, (_, i) => prev[i] ?? '')
              return next
            })
          }}
          placeholder="Пример: D = ___2 - 4 * ___ * ___"
          onKeyDown={(e) => e.stopPropagation()}
        />
        {blankCount > 0 && (
          <>
            <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              Правильные ответы ({blankCount})
            </label>
            {Array.from({ length: blankCount }, (_, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-12 text-xs" style={{ color: 'var(--text-muted)' }}>Пропуск {i + 1}:</span>
                <input
                  className="flex-1 rounded border px-3 py-1.5 text-sm focus:outline-none"
                  style={formInputStyle}
                  value={fbAnswers[i] ?? ''}
                  onChange={(e) => {
                    const next = [...fbAnswers]
                    next[i] = e.target.value
                    setFbAnswers(next)
                  }}
                  placeholder={`Ответ ${i + 1}`}
                  onKeyDown={(e) => e.stopPropagation()}
                />
              </div>
            ))}
          </>
        )}
      </div>
    )
  }

  // --- Preview renderers ---

  const renderPreview = () => {
    const config = buildConfig()
    if (!config) return null

    switch (config.type) {
      case 'multiple_choice':
        return <MultipleChoiceExercise config={config} onComplete={() => {}} />
      case 'match_pairs':
        return <MatchPairsExercise config={config} onComplete={() => {}} />
      case 'sort_order':
        return <SortOrderExercise config={config} onComplete={() => {}} />
      case 'true_false':
        return <TrueFalseExercise config={config} onComplete={() => {}} />
      case 'fill_blank':
        // Import FillBlankExercise would create circular dep, so inline a simple preview
        return (
          <div className="rounded-lg border p-4" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)' }}>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Предпросмотр: {config.text}
            </p>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
              Ответы: {config.blanks.map((b) => b.correctAnswer).join(', ')}
            </p>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="mx-4 flex max-h-[85vh] w-full max-w-lg flex-col rounded-xl border shadow-xl" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)' }}>
        {/* Header */}
        <div className="flex items-center justify-between border-b px-5 py-3" style={{ borderColor: 'var(--border)' }}>
          <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            {step === 1 && 'Создать упражнение'}
            {step === 2 && `${TYPE_LABELS[selectedType!]?.label ?? ''} - Настройка`}
            {step === 3 && 'Предпросмотр'}
          </h2>
          <button
            className="text-lg hover:opacity-70"
            style={{ color: 'var(--text-muted)' }}
            onClick={onClose}
          >
            &times;
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {/* Step 1: Select type */}
          {step === 1 && (
            <div className="grid grid-cols-2 gap-3">
              {(Object.entries(TYPE_LABELS) as [BuilderExerciseType, { label: string; icon: string }][]).map(
                ([type, { label, icon }]) => (
                  <button
                    key={type}
                    className="flex flex-col items-center gap-2 rounded-lg border p-4 text-center transition-colors hover:border-blue-400 hover:bg-blue-50"
                    style={{ borderColor: 'var(--border)' }}
                    onClick={() => handleSelectType(type)}
                  >
                    <span className="text-lg font-mono text-blue-500">{icon}</span>
                    <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                      {label}
                    </span>
                  </button>
                ),
              )}
            </div>
          )}

          {/* Step 2: Configure */}
          {step === 2 && selectedType === 'multiple_choice' && renderMultipleChoiceForm()}
          {step === 2 && selectedType === 'match_pairs' && renderMatchPairsForm()}
          {step === 2 && selectedType === 'sort_order' && renderSortOrderForm()}
          {step === 2 && selectedType === 'true_false' && renderTrueFalseForm()}
          {step === 2 && selectedType === 'fill_blank' && renderFillBlankForm()}

          {/* Step 3: Preview */}
          {step === 3 && (
            <div>
              <p className="mb-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                Так будет выглядеть упражнение для учеников:
              </p>
              {renderPreview()}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t px-5 py-3" style={{ borderColor: 'var(--border)' }}>
          <div>
            {step > 1 && (
              <button
                className="rounded px-3 py-1.5 text-xs hover:opacity-80"
                style={{ color: 'var(--text-muted)' }}
                onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
              >
                &larr; Назад
              </button>
            )}
          </div>
          <div className="flex gap-2">
            {step === 2 && (
              <button
                className="rounded px-4 py-1.5 text-xs hover:opacity-80 disabled:opacity-40"
                style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
                onClick={() => setStep(3)}
                disabled={!canPreview()}
              >
                Предпросмотр
              </button>
            )}
            {(step === 2 || step === 3) && (
              <button
                className="rounded bg-blue-500 px-4 py-1.5 text-xs text-white hover:bg-blue-600 disabled:opacity-40"
                onClick={handleCreate}
                disabled={!canPreview()}
              >
                Создать
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
