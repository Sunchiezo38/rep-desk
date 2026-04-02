import { useState } from 'react'
import { safeParse } from '../../shared/safeParse'

export interface LessonPlan {
  id: string
  studentName: string
  topic: string
  date: string
  status: 'planned' | 'active' | 'completed'
  notes: string
}

const STORAGE_KEY = 'lesson_plans'

function loadPlans(): LessonPlan[] {
  return safeParse(localStorage.getItem(STORAGE_KEY), [] as LessonPlan[])
}
function savePlans(plans: LessonPlan[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(plans))
}

export function LessonPlanner({ onBack }: { onBack: () => void }) {
  const [plans, setPlans] = useState(loadPlans)
  const [mode, setMode] = useState<'kanban' | 'calendar'>('kanban')
  const [month, setMonth] = useState(new Date().getMonth())
  const [year, setYear] = useState(new Date().getFullYear())

  const update = (updated: LessonPlan[]) => { setPlans(updated); savePlans(updated) }

  const addPlan = (status: LessonPlan['status'] = 'planned') => {
    const topic = prompt('Тема урока:') || ''
    const student = prompt('Ученик:') || ''
    const plan: LessonPlan = { id: crypto.randomUUID(), studentName: student, topic, date: new Date().toISOString().slice(0, 10), status, notes: '' }
    update([...plans, plan])
  }

  const movePlan = (id: string, status: LessonPlan['status']) => {
    update(plans.map(p => p.id === id ? { ...p, status } : p))
  }

  const deletePlan = (id: string) => update(plans.filter(p => p.id !== id))

  const columns: Array<{ status: LessonPlan['status']; title: string }> = [
    { status: 'planned', title: 'Запланировано' },
    { status: 'active', title: 'Сегодня' },
    { status: 'completed', title: 'Завершено' },
  ]

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Планировщик</h1>
          <div className="flex gap-2">
            <button className={`rounded px-3 py-1 text-sm ${mode === 'kanban' ? 'bg-blue-500 text-white' : ''}`} style={mode !== 'kanban' ? { backgroundColor: 'var(--bg-card)', color: 'var(--text-secondary)' } : undefined} onClick={() => setMode('kanban')}>Kanban</button>
            <button className={`rounded px-3 py-1 text-sm ${mode === 'calendar' ? 'bg-blue-500 text-white' : ''}`} style={mode !== 'calendar' ? { backgroundColor: 'var(--bg-card)', color: 'var(--text-secondary)' } : undefined} onClick={() => setMode('calendar')}>Календарь</button>
            <button className="rounded border px-4 py-1 text-sm hover:bg-[var(--bg-hover)]" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }} onClick={onBack}>&larr;</button>
          </div>
        </div>

        {mode === 'kanban' ? (
          <div className="flex gap-4">
            {columns.map(col => (
              <div key={col.status} className="min-h-[400px] flex-1 rounded-lg p-3" style={{ backgroundColor: 'var(--bg-tertiary)' }}
                onDragOver={e => e.preventDefault()}
                onDrop={e => { const id = e.dataTransfer.getData('planId'); if (id) movePlan(id, col.status) }}>
                <h3 className="mb-3 text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>{col.title} ({plans.filter(p => p.status === col.status).length})</h3>
                {plans.filter(p => p.status === col.status).map(p => (
                  <div key={p.id} draggable onDragStart={e => e.dataTransfer.setData('planId', p.id)}
                    className="mb-2 cursor-grab rounded-lg border p-3 shadow-sm active:cursor-grabbing" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                    <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{p.topic || 'Без темы'}</div>
                    <div className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>{p.date} · {p.studentName || '—'}</div>
                    <button className="mt-1 text-[10px] text-red-400 hover:text-red-600" onClick={() => deletePlan(p.id)}>Удалить</button>
                  </div>
                ))}
                <button className="mt-2 w-full rounded border border-dashed p-2 text-xs hover:bg-[var(--bg-hover)]" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }} onClick={() => addPlan(col.status)}>+ Добавить</button>
              </div>
            ))}
          </div>
        ) : (
          <CalendarView plans={plans} month={month} year={year}
            onPrevMonth={() => { if (month === 0) { setMonth(11); setYear(y => y - 1) } else setMonth(m => m - 1) }}
            onNextMonth={() => { if (month === 11) { setMonth(0); setYear(y => y + 1) } else setMonth(m => m + 1) }}
          />
        )}
      </div>
    </div>
  )
}

function CalendarView({ plans, month, year, onPrevMonth, onNextMonth }: {
  plans: LessonPlan[]; month: number; year: number; onPrevMonth: () => void; onNextMonth: () => void
}) {
  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const today = new Date()
  const isToday = (d: number) => d === today.getDate() && month === today.getMonth() && year === today.getFullYear()
  const MONTHS = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь']

  const cells: Array<{ day: number | null; lessons: LessonPlan[] }> = []
  for (let i = 0; i < firstDay; i++) cells.push({ day: null, lessons: [] })
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    cells.push({ day: d, lessons: plans.filter(p => p.date === dateStr) })
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-center gap-4">
        <button className="hover:opacity-80" style={{ color: 'var(--text-muted)' }} onClick={onPrevMonth}>&larr;</button>
        <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>{MONTHS[month]} {year}</span>
        <button className="hover:opacity-80" style={{ color: 'var(--text-muted)' }} onClick={onNextMonth}>&rarr;</button>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d => <div key={d} className="p-2 text-center text-xs font-medium" style={{ color: 'var(--text-muted)' }}>{d}</div>)}
        {cells.map((cell, i) => (
          <div key={i} className={`min-h-[80px] rounded border p-1 ${cell.day && isToday(cell.day) ? 'border-blue-400 bg-blue-50' : ''}`} style={!(cell.day && isToday(cell.day)) ? { borderColor: 'var(--border)', backgroundColor: !cell.day ? 'var(--bg-tertiary)' : 'var(--bg-card)' } : undefined}>
            {cell.day && <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{cell.day}</div>}
            {cell.lessons.map(l => (
              <div key={l.id} className="mt-0.5 truncate rounded bg-blue-100 px-1 text-[10px] text-blue-700">{l.studentName}: {l.topic || '—'}</div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
