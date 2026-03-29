import { useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { lessonsApi } from '../api/lessonsApi'

interface LessonItem {
  id: string
  title: string | null
  status: string
  created_at: string
}

export function DashboardPage({ onOpenLesson }: { onOpenLesson: (id: string) => void }) {
  const { user, logout } = useAuth()
  const [lessons, setLessons] = useState<LessonItem[]>([])

  const load = useCallback(async () => {
    try {
      const data = await lessonsApi.list()
      setLessons(data)
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleCreate = async () => {
    const lesson = await lessonsApi.create({ title: 'New Lesson' })
    onOpenLesson(lesson.id)
  }

  const statusColor: Record<string, string> = {
    draft: 'bg-gray-200 text-gray-600',
    active: 'bg-green-100 text-green-700',
    completed: 'bg-blue-100 text-blue-700',
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Rep Desk</h1>
            <p className="text-sm text-gray-500">{user?.name} ({user?.email})</p>
          </div>
          <div className="flex gap-2">
            <button
              className="rounded bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
              onClick={handleCreate}
            >
              New Lesson
            </button>
            <button
              className="rounded border px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
              onClick={logout}
            >
              Logout
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {lessons.length === 0 && (
            <p className="py-8 text-center text-sm text-gray-400">No lessons yet</p>
          )}
          {lessons.map(l => (
            <button
              key={l.id}
              className="flex w-full items-center gap-3 rounded-lg bg-white p-4 text-left shadow-sm transition hover:shadow-md"
              onClick={() => onOpenLesson(l.id)}
            >
              <div className="flex-1">
                <p className="font-medium text-gray-800">{l.title || 'Untitled'}</p>
                <p className="text-xs text-gray-400">{new Date(l.created_at).toLocaleDateString()}</p>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-xs ${statusColor[l.status] || ''}`}>
                {l.status}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
