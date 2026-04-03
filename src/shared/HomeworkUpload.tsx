import { useState, useRef, useCallback } from 'react'

interface HomeworkSubmission {
  id: string
  studentName: string
  imageDataUrl: string
  timestamp: number
  status: 'pending' | 'accepted' | 'revision' | 'on_board'
}

// ── Student-side: upload button ──

export function StudentHomeworkButton({
  onSubmit,
}: {
  studentName?: string
  onSubmit: (imageDataUrl: string) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const handleFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return
    if (file.size > 5 * 1024 * 1024) { alert('Файл слишком большой (макс. 5MB)'); return }

    setUploading(true)
    const reader = new FileReader()
    reader.onload = () => {
      onSubmit(reader.result as string)
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
    reader.readAsDataURL(file)
  }, [onSubmit])

  return (
    <>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      <button
        className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-sm text-blue-700 transition-colors hover:bg-blue-200 disabled:opacity-40"
        onClick={() => fileRef.current?.click()}
        disabled={uploading}
        title="Загрузить домашнее задание"
      >
        {uploading ? '...' : '\uD83D\uDCCE'}
      </button>
    </>
  )
}

// ── Teacher-side: notification + preview ──

export function HomeworkNotification({
  submissions,
  onPutOnBoard,
  onAccept,
  onRequestRevision,
  onDismiss,
}: {
  submissions: HomeworkSubmission[]
  onPutOnBoard: (submission: HomeworkSubmission) => void
  onAccept: (id: string) => void
  onRequestRevision: (id: string) => void
  onDismiss: (id: string) => void
}) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const pending = submissions.filter(s => s.status === 'pending')

  if (pending.length === 0) return null

  return (
    <div className="fixed top-12 right-4 z-[160] w-72 rounded-xl shadow-xl" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
      <div className="flex items-center justify-between border-b px-3 py-2" style={{ borderColor: 'var(--border)' }}>
        <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          Домашние задания ({pending.length})
        </span>
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
          {pending.length}
        </span>
      </div>

      <div className="max-h-[400px] overflow-y-auto">
        {pending.map(sub => (
          <div key={sub.id} className="border-b p-3" style={{ borderColor: 'var(--border)' }}>
            <div className="mb-1 flex items-center justify-between">
              <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{sub.studentName}</span>
              <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                {new Date(sub.timestamp).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            {/* Preview */}
            <div
              className="mb-2 cursor-pointer overflow-hidden rounded-lg border"
              style={{ borderColor: 'var(--border)', maxHeight: expanded === sub.id ? 300 : 80 }}
              onClick={() => setExpanded(expanded === sub.id ? null : sub.id)}
            >
              <img src={sub.imageDataUrl} alt="homework" className="w-full object-contain" />
            </div>

            {/* Action buttons */}
            <div className="flex gap-1.5">
              <button
                className="flex-1 rounded bg-blue-100 py-1 text-xs font-medium text-blue-700 hover:bg-blue-200"
                onClick={() => onPutOnBoard(sub)}
              >
                On board
              </button>
              <button
                className="flex-1 rounded bg-green-100 py-1 text-xs font-medium text-green-700 hover:bg-green-200"
                onClick={() => onAccept(sub.id)}
              >
                Accept
              </button>
              <button
                className="flex-1 rounded bg-amber-100 py-1 text-xs font-medium text-amber-700 hover:bg-amber-200"
                onClick={() => onRequestRevision(sub.id)}
              >
                Revision
              </button>
              <button
                className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-500 hover:bg-gray-200"
                onClick={() => onDismiss(sub.id)}
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export type { HomeworkSubmission }
