import { useMemo, useState } from 'react'
import type { LessonManager, Lesson } from '../app/LessonManager'
import { loadMetrics } from '../board/analytics/LessonAnalytics'

/* ── Types ─────────────────────────────────────────────── */

interface StudentSummary {
  name: string
  lessonsCount: number
  totalMinutes: number
  lastLessonDate: string
  topics: string[]
}

/* ── Helpers ────────────────────────────────────────────── */

/**
 * Compute duration of a single lesson in minutes.
 * Prefers startedAt/endedAt range; falls back to stored LessonMetrics.
 */
function lessonMinutes(lesson: Lesson): number {
  if (lesson.startedAt && lesson.endedAt) {
    return Math.round(
      (lesson.endedAt.getTime() - lesson.startedAt.getTime()) / 60_000,
    )
  }
  const m = loadMetrics(lesson.id)
  return m?.duration_minutes ?? 0
}

/**
 * Walk every lesson that has a studentName, group by name (case-trimmed),
 * then produce a sorted summary list (most-recently active students first).
 */
function aggregateStudents(lessonManager: LessonManager): StudentSummary[] {
  const lessons = lessonManager.getLessons()

  const map = new Map<
    string,
    { count: number; minutes: number; lastDate: Date; topics: Set<string> }
  >()

  for (const l of lessons) {
    // Resolve display name: explicit studentName, or look up via studentId
    const name =
      l.studentName?.trim() ||
      lessonManager.getStudentName(l.studentId)?.trim()
    if (!name) continue

    const key = name.toLowerCase()
    let entry = map.get(key)
    if (!entry) {
      entry = { count: 0, minutes: 0, lastDate: new Date(0), topics: new Set() }
      map.set(key, entry)
    }

    entry.count++
    entry.minutes += lessonMinutes(l)

    const refDate = l.startedAt ?? l.createdAt
    if (refDate > entry.lastDate) entry.lastDate = refDate

    const topic = l.title?.trim()
    if (topic && topic !== 'Без названия') entry.topics.add(topic)
  }

  const summaries: StudentSummary[] = []

  for (const [key, v] of map) {
    // Reconstruct display name with original casing from the most recent lesson
    const displayName =
      lessons.find(
        l =>
          (l.studentName?.trim().toLowerCase() === key ||
            lessonManager.getStudentName(l.studentId)?.trim().toLowerCase() === key),
      )?.studentName?.trim() ??
      lessonManager
        .getStudents()
        .find(s => s.name.trim().toLowerCase() === key)?.name ??
      key

    summaries.push({
      name: displayName,
      lessonsCount: v.count,
      totalMinutes: v.minutes,
      lastLessonDate: v.lastDate.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      topics: [...v.topics].slice(0, 5),
    })
  }

  // Most recently active students first
  return summaries.sort((a, b) => {
    const da = map.get(a.name.toLowerCase())?.lastDate.getTime() ?? 0
    const db = map.get(b.name.toLowerCase())?.lastDate.getTime() ?? 0
    return db - da
  })
}

function pluralLessons(n: number): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return `${n} урок`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} урока`
  return `${n} уроков`
}

function formatHours(minutes: number): string {
  if (minutes < 60) return `${minutes} мин`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h} ч ${m} мин` : `${h} ч`
}

/* ── Avatar ─────────────────────────────────────────────── */

const AVATAR_COLORS = [
  { bg: 'bg-blue-100', text: 'text-blue-600' },
  { bg: 'bg-purple-100', text: 'text-purple-600' },
  { bg: 'bg-emerald-100', text: 'text-emerald-600' },
  { bg: 'bg-amber-100', text: 'text-amber-600' },
  { bg: 'bg-rose-100', text: 'text-rose-600' },
  { bg: 'bg-cyan-100', text: 'text-cyan-600' },
]

function avatarColor(name: string) {
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

/* ── Card Component ─────────────────────────────────────── */

function StudentCard({
  student,
  onNewLesson,
  onProgress,
}: {
  student: StudentSummary
  onNewLesson?: () => void
  onProgress?: () => void
}) {
  const color = avatarColor(student.name)
  const initial = student.name.charAt(0).toUpperCase()

  return (
    <div
      className="flex flex-col rounded-xl p-5 transition-shadow hover:shadow-md"
      style={{
        backgroundColor: 'var(--bg-card)',
        boxShadow: 'var(--shadow)',
        border: '1px solid var(--border)',
      }}
    >
      {/* Header */}
      <div className="mb-3 flex items-center gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg font-bold ${color.bg} ${color.text}`}
        >
          {initial}
        </div>
        <div className="min-w-0">
          <div className="truncate font-medium" style={{ color: 'var(--text-primary)' }}>
            {student.name}
          </div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {pluralLessons(student.lessonsCount)}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-3 space-y-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
        <div className="flex items-center gap-1.5">
          <span>📅</span>
          <span>Последний урок: {student.lastLessonDate}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span>⏱</span>
          <span>Всего: {formatHours(student.totalMinutes)}</span>
        </div>
        {student.topics.length > 0 && (
          <div className="flex items-start gap-1.5">
            <span className="mt-0.5">📚</span>
            <span className="line-clamp-2">{student.topics.join(', ')}</span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="mt-auto flex gap-2 pt-2">
        {onNewLesson && (
          <button
            className="flex-1 rounded-lg bg-blue-500 py-1.5 text-xs font-medium text-white hover:bg-blue-600 transition-colors"
            onClick={onNewLesson}
          >
            Новый урок
          </button>
        )}
        {onProgress && (
          <button
            className="flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border)',
            }}
            onClick={onProgress}
          >
            Прогресс
          </button>
        )}
      </div>
    </div>
  )
}

/* ── Section Component ──────────────────────────────────── */

export function StudentCardsSection({
  lessonManager,
  onNewLesson,
  onProgress,
}: {
  lessonManager: LessonManager
  onNewLesson?: (studentName: string) => void
  onProgress?: (studentName: string) => void
}) {
  const students = useMemo(() => aggregateStudents(lessonManager), [lessonManager])

  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    if (!search.trim()) return students
    const q = search.trim().toLowerCase()
    return students.filter(
      s =>
        s.name.toLowerCase().includes(q) ||
        s.topics.some(t => t.toLowerCase().includes(q)),
    )
  }, [students, search])

  if (students.length === 0) {
    return (
      <section className="mt-8">
        <h2 className="mb-4 text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
          Мои ученики
        </h2>
        <div
          className="rounded-xl p-12 text-center"
          style={{ backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow)' }}
        >
          <div className="mb-3 text-4xl">👨‍🎓</div>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Ученики появятся после проведения уроков
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="mt-8">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
            Мои ученики
          </h2>
          <span
            className="inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-full px-1.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--accent, #3b82f6)',
              color: '#fff',
            }}
          >
            {students.length}
          </span>
        </div>

        {students.length > 3 && (
          <input
            type="text"
            placeholder="Поиск ученика..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="rounded-lg px-3 py-1.5 text-xs outline-none transition-shadow focus:ring-2 focus:ring-blue-300"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
            }}
          />
        )}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map(s => (
          <StudentCard
            key={s.name}
            student={s}
            onNewLesson={onNewLesson ? () => onNewLesson(s.name) : undefined}
            onProgress={onProgress ? () => onProgress(s.name) : undefined}
          />
        ))}
      </div>

      {filtered.length === 0 && search.trim() && (
        <p className="mt-4 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
          Ничего не найдено по запросу &laquo;{search}&raquo;
        </p>
      )}
    </section>
  )
}
