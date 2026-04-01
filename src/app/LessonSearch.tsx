import { useState, useMemo, useEffect, useRef, useCallback } from 'react'

export interface SearchableLesson {
  id: string
  title: string
  studentName?: string
  topic?: string
  createdAt: string | Date
  boardTexts?: string[]
  boardFormulas?: string[]
}

/**
 * Wrap every occurrence of `query` in the given `text` with a <mark> tag.
 * The query is escaped so regex special characters are treated as literals.
 */
export function highlightMatch(text: string, query: string): string {
  if (!query) return text
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return text.replace(new RegExp(`(${escaped})`, 'gi'), '<mark class="bg-yellow-200 dark:bg-yellow-700 rounded px-0.5">$1</mark>')
}

function matchesQuery(lesson: SearchableLesson, q: string): boolean {
  const lower = q.toLowerCase()

  if (lesson.title.toLowerCase().includes(lower)) return true
  if (lesson.studentName?.toLowerCase().includes(lower)) return true
  if (lesson.topic?.toLowerCase().includes(lower)) return true
  if (lesson.boardTexts?.some(t => t.toLowerCase().includes(lower))) return true
  if (lesson.boardFormulas?.some(f => f.toLowerCase().includes(lower))) return true

  return false
}

export function LessonSearchBar({ lessons, onFilter }: {
  lessons: SearchableLesson[]
  onFilter: (filtered: SearchableLesson[], query: string) => void
}) {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Debounced filtering
  const applyFilter = useCallback(
    (q: string) => {
      if (q.length < 2) {
        onFilter(lessons, q)
        return
      }
      const filtered = lessons.filter(l => matchesQuery(l, q))
      onFilter(filtered, q)
    },
    [lessons, onFilter],
  )

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => applyFilter(query), 300)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [query, applyFilter])

  // Ctrl+F hotkey
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const clearQuery = () => {
    setQuery('')
    inputRef.current?.focus()
  }

  return (
    <div className="relative mb-4">
      {/* Search icon */}
      <svg
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
        width={16} height={16} viewBox="0 0 24 24" fill="none"
        stroke="var(--text-muted)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
      >
        <circle cx={11} cy={11} r={8} />
        <line x1={21} y1={21} x2={16.65} y2={16.65} />
      </svg>

      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={e => setQuery(e.target.value)}
        onKeyDown={e => e.stopPropagation()}
        placeholder="Поиск: тема, ученик, формула..."
        className="w-full rounded-lg border py-2.5 pl-10 pr-9 text-sm focus:border-blue-400 focus:outline-none"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border)',
          color: 'var(--text-primary)',
        }}
      />

      {/* Clear button */}
      {query.length > 0 && (
        <button
          onClick={clearQuery}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-sm leading-none hover:opacity-70"
          style={{ color: 'var(--text-muted)' }}
          aria-label="Очистить поиск"
        >
          &times;
        </button>
      )}
    </div>
  )
}

/**
 * Renders a list of search results with highlighted matches.
 * Meant to be used alongside `LessonSearchBar`.
 */
export function LessonSearchResults({ lessons, query, onOpen }: {
  lessons: SearchableLesson[]
  query: string
  onOpen: (id: string) => void
}) {
  if (query.length < 2) return null

  if (lessons.length === 0) {
    return (
      <p className="py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
        Ничего не найдено
      </p>
    )
  }

  return (
    <div className="space-y-2">
      {lessons.map(l => {
        const snippets: string[] = []
        if (l.studentName) snippets.push(`Ученик: ${l.studentName}`)
        if (l.topic) snippets.push(l.topic)
        if (l.boardTexts?.length) snippets.push(l.boardTexts[0].slice(0, 60))
        if (l.boardFormulas?.length) snippets.push(l.boardFormulas[0])

        return (
          <button
            key={l.id}
            className="w-full rounded-lg p-3 text-left transition-shadow hover:shadow-md"
            style={{ backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow)' }}
            onClick={() => onOpen(l.id)}
          >
            <div
              className="text-sm font-medium"
              style={{ color: 'var(--text-primary)' }}
              dangerouslySetInnerHTML={{ __html: highlightMatch(l.title || 'Без названия', query) }}
            />
            {snippets.length > 0 && (
              <div
                className="mt-1 truncate text-xs"
                style={{ color: 'var(--text-muted)' }}
                dangerouslySetInnerHTML={{ __html: highlightMatch(snippets.join(' / '), query) }}
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
