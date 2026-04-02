import { useState, useMemo } from 'react'
import type { LessonManager } from './LessonManager'
import { safeParse } from '../shared/safeParse'

interface SearchResult {
  type: 'lesson' | 'text' | 'formula'
  lessonId: string
  title: string
  snippet: string
}

export function SearchPage({ lessonManager, onBack, onOpenLesson }: {
  lessonManager: LessonManager
  onBack: () => void
  onOpenLesson: (id: string) => void
}) {
  const [query, setQuery] = useState('')

  const results = useMemo(() => {
    if (query.length < 2) return []
    const q = query.toLowerCase()
    const found: SearchResult[] = []

    for (const lesson of lessonManager.getLessons()) {
      if (lesson.title.toLowerCase().includes(q)) {
        found.push({ type: 'lesson', lessonId: lesson.id, title: lesson.title, snippet: `Урок: ${lesson.title}` })
      }

      {
        const raw = localStorage.getItem(`board_${lesson.id}`)
        const data = safeParse(raw, null)
        if (data !== null) {
          for (const page of (data as { pages?: { texts?: { text: string }[]; latexObjects?: { latex: string }[] }[] }).pages ?? []) {
            for (const t of page.texts ?? []) {
              if (t.text.toLowerCase().includes(q)) {
                found.push({ type: 'text', lessonId: lesson.id, title: lesson.title, snippet: t.text.slice(0, 80) })
              }
            }
            for (const l of page.latexObjects ?? []) {
              if (l.latex.toLowerCase().includes(q)) {
                found.push({ type: 'formula', lessonId: lesson.id, title: lesson.title, snippet: l.latex })
              }
            }
          }
        }
      }

      try {
        const notes = localStorage.getItem(`notes_${lesson.id}`)
        if (notes?.toLowerCase().includes(q)) {
          found.push({ type: 'text', lessonId: lesson.id, title: lesson.title, snippet: notes.slice(0, 80) })
        }
      } catch { /* ok */ }
    }

    return found.slice(0, 20)
  }, [query, lessonManager])

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center gap-3">
          <button className="hover:opacity-80" style={{ color: 'var(--text-muted)' }} onClick={onBack}>&larr;</button>
          <input
            className="flex-1 rounded-lg border px-4 py-2.5 text-sm focus:border-blue-400 focus:outline-none"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
            value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Поиск по урокам, доскам, формулам..."
            autoFocus onKeyDown={e => e.stopPropagation()}
          />
        </div>

        {results.length > 0 ? (
          <div className="space-y-2">
            {results.map((r, i) => (
              <button key={i} className="w-full rounded-lg p-4 text-left shadow-sm hover:shadow-md" style={{ backgroundColor: 'var(--bg-card)' }}
                onClick={() => onOpenLesson(r.lessonId)}>
                <div className="flex items-center gap-2">
                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                    r.type === 'lesson' ? 'bg-blue-100 text-blue-700' : r.type === 'formula' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'
                  }`}>{r.type === 'lesson' ? 'Урок' : r.type === 'formula' ? 'Формула' : 'Текст'}</span>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{r.title}</span>
                </div>
                <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>{r.snippet}</p>
              </button>
            ))}
          </div>
        ) : query.length >= 2 ? (
          <p className="text-center text-sm" style={{ color: 'var(--text-muted)' }}>Ничего не найдено</p>
        ) : null}
      </div>
    </div>
  )
}
