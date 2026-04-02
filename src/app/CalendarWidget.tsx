import { useMemo } from 'react'

interface CalendarLesson {
  id: string
  title: string
  createdAt: string | Date
  status?: string
}

const MONTH_NAMES = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
]

const DAY_NAMES = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

export function CalendarWidget({ lessons, onDayClick }: {
  lessons: CalendarLesson[]
  onDayClick?: (date: Date, dayLessons: CalendarLesson[]) => void
}) {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()

  const { firstDayOffset, daysInMonth, lessonDays } = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay()
    // Convert Sunday=0 to Monday-first (Mon=0, Sun=6)
    const offset = firstDay === 0 ? 6 : firstDay - 1
    const days = new Date(year, month + 1, 0).getDate()

    const dayMap = new Map<number, CalendarLesson[]>()
    for (const lesson of lessons) {
      const d = new Date(lesson.createdAt)
      if (d.getMonth() === month && d.getFullYear() === year) {
        const day = d.getDate()
        if (!dayMap.has(day)) dayMap.set(day, [])
        dayMap.get(day)!.push(lesson)
      }
    }

    return { firstDayOffset: offset, daysInMonth: days, lessonDays: dayMap }
  }, [lessons, year, month])

  const todayDate = now.getDate()

  return (
    <div className="rounded-xl border p-4" style={{ backgroundColor: 'var(--bg-card, #fff)', borderColor: 'var(--border, #e5e7eb)' }}>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-semibold" style={{ color: 'var(--text-primary, #1a1a1a)' }}>
          {MONTH_NAMES[month]} {year}
        </span>
        <span className="text-xs" style={{ color: 'var(--text-muted, #999)' }}>
          {lessons.filter(l => { const d = new Date(l.createdAt); return d.getMonth() === month && d.getFullYear() === year }).length} уроков
        </span>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {DAY_NAMES.map(d => (
          <div key={d} className="py-1 font-medium" style={{ color: 'var(--text-muted, #999)' }}>{d}</div>
        ))}

        {/* Empty cells before first day */}
        {Array.from({ length: firstDayOffset }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {/* Day cells */}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1
          const isToday = day === todayDate
          const dayLessons = lessonDays.get(day)
          const hasLessons = !!dayLessons && dayLessons.length > 0

          return (
            <div
              key={day}
              className={`relative cursor-pointer rounded py-1 transition-colors ${
                isToday ? 'bg-blue-500 text-white font-bold' :
                hasLessons ? 'font-semibold hover:bg-blue-50' : 'hover:bg-[var(--bg-hover)]'
              }`}
              style={!isToday ? { color: hasLessons ? 'var(--text-primary, #1a1a1a)' : 'var(--text-secondary, #666)' } : undefined}
              onClick={() => {
                if (onDayClick && dayLessons) {
                  onDayClick(new Date(year, month, day), dayLessons)
                }
              }}
              title={hasLessons ? `${dayLessons.length} урок(ов)` : undefined}
            >
              {day}
              {hasLessons && !isToday && (
                <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-green-400" />
              )}
              {hasLessons && isToday && (
                <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-white" />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
