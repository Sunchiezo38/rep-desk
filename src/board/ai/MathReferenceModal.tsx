import { useState, useMemo, useCallback } from 'react'
import katex from 'katex'
import { MATH_TOPICS, MATH_CATEGORIES, type MathTopic } from './MathReference'

function renderLatex(latex: string): string {
  try {
    return katex.renderToString(latex, { throwOnError: false, displayMode: true })
  } catch {
    return `<span style="color:#e53935">Ошибка LaTeX</span>`
  }
}

function TopicCard({
  topic,
  expanded,
  onToggle,
  onInsertLatex,
}: {
  topic: MathTopic
  expanded: boolean
  onToggle: () => void
  onInsertLatex?: (latex: string, x: number, y: number) => void
}) {
  const handleInsert = useCallback(
    (latex: string) => {
      if (!onInsertLatex) return
      const cx = window.innerWidth / 2
      const cy = window.innerHeight / 2
      onInsertLatex(latex, cx, cy)
    },
    [onInsertLatex],
  )

  return (
    <div className="rounded-lg border" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)' }}>
      <button
        className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-[var(--bg-hover)]"
        onClick={onToggle}
      >
        <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{topic.name}</span>
        <svg
          className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
          style={{ color: 'var(--text-muted)' }}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="border-t px-4 py-3" style={{ borderColor: 'var(--border)' }}>
          {/* Формулы */}
          <div className="mb-3">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
              Формулы
            </h4>
            <div className="space-y-2">
              {topic.formulas.map((f, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 rounded-md border px-3 py-2"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)' }}
                >
                  <div className="min-w-0 flex-1">
                    <p className="mb-1 text-xs" style={{ color: 'var(--text-muted)' }}>{f.name}</p>
                    <div
                      className="overflow-x-auto text-sm"
                      style={{ color: 'var(--text-primary)' }}
                      dangerouslySetInnerHTML={{ __html: renderLatex(f.latex) }}
                    />
                  </div>
                  {onInsertLatex && (
                    <button
                      className="shrink-0 rounded bg-blue-500 px-2 py-1 text-xs font-medium text-white hover:bg-blue-600"
                      title="Вставить на доску"
                      onClick={() => handleInsert(f.latex)}
                    >
                      Вставить
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Советы */}
          <div className="mb-3">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
              Советы
            </h4>
            <ul className="space-y-1">
              {topic.tips.map((tip, i) => (
                <li key={i} className="flex gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  <span className="mt-0.5 shrink-0 text-blue-400">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Примеры */}
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
              Примеры
            </h4>
            <div className="space-y-2">
              {topic.examples.map((ex, i) => (
                <div
                  key={i}
                  className="rounded-md border px-3 py-2"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)' }}
                >
                  <p className="mb-1 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {ex.problem}
                  </p>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{ex.solution}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export function MathReferenceModal({
  onClose,
  onInsertLatex,
}: {
  onClose: () => void
  onInsertLatex?: (latex: string, x: number, y: number) => void
}) {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    let topics = MATH_TOPICS

    if (activeCategory) {
      topics = topics.filter((t) => t.category === activeCategory)
    }

    const q = search.trim().toLowerCase()
    if (q) {
      topics = topics.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.formulas.some((f) => f.name.toLowerCase().includes(q)) ||
          t.category.toLowerCase().includes(q),
      )
    }

    return topics
  }, [search, activeCategory])

  const handleToggle = useCallback((id: string) => {
    setExpandedId((prev) => (prev === id ? null : id))
  }, [])

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="flex max-h-[80vh] w-full max-w-2xl flex-col rounded-xl shadow-2xl"
        style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: 'var(--border)' }}>
          <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
            Математический справочник
          </h2>
          <button
            className="rounded p-1 hover:bg-[var(--bg-hover)]"
            style={{ color: 'var(--text-muted)' }}
            onClick={onClose}
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Search */}
        <div className="border-b px-5 py-3" style={{ borderColor: 'var(--border)' }}>
          <input
            className="w-full rounded-lg border px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по теме или формуле..."
            autoFocus
            onKeyDown={(e) => {
              e.stopPropagation()
              if (e.key === 'Escape') onClose()
            }}
          />
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-1.5 border-b px-5 py-3" style={{ borderColor: 'var(--border)' }}>
          <button
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              activeCategory === null
                ? 'bg-blue-500 text-white'
                : 'hover:bg-[var(--bg-hover)]'
            }`}
            style={activeCategory === null ? undefined : { backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
            onClick={() => setActiveCategory(null)}
          >
            Все
          </button>
          {MATH_CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                activeCategory === cat
                  ? 'bg-blue-500 text-white'
                  : 'hover:bg-[var(--bg-hover)]'
              }`}
              style={activeCategory === cat ? undefined : { backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
              onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Topic list */}
        <div className="flex-1 overflow-y-auto px-5 py-3">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              Ничего не найдено. Попробуйте другой запрос.
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map((topic) => (
                <TopicCard
                  key={topic.id}
                  topic={topic}
                  expanded={expandedId === topic.id}
                  onToggle={() => handleToggle(topic.id)}
                  onInsertLatex={onInsertLatex}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t px-5 py-3" style={{ borderColor: 'var(--border)' }}>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {filtered.length} из {MATH_TOPICS.length} тем
          </span>
          <button
            className="rounded-lg px-4 py-2 text-sm hover:bg-[var(--bg-hover)]"
            style={{ color: 'var(--text-secondary)' }}
            onClick={onClose}
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  )
}
