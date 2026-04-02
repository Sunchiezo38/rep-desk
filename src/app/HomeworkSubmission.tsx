import { useState, useEffect } from 'react'
import { showToast } from '../shared/Toast'

// ── Student: upload homework ──

export function HomeworkUploadModal({
  onSubmit,
  onCancel,
}: {
  onSubmit: (dataUrl: string, comment: string) => void
  onCancel: () => void
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onCancel])

  const [preview, setPreview] = useState<string | null>(null)
  const [comment, setComment] = useState('')

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('Только изображения', 'error')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Максимум 5 MB', 'error')
      return
    }
    const reader = new FileReader()
    reader.onload = () => setPreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50" onClick={onCancel}>
      <div className="w-[400px] rounded-xl p-6 shadow-2xl max-h-[80vh] overflow-y-auto" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onClick={e => e.stopPropagation()}>
        <h3 className="mb-3 text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Отправить ДЗ</h3>

        {!preview ? (
          <label className="flex h-40 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed hover:border-blue-400 hover:bg-blue-50" style={{ borderColor: 'var(--border)' }}>
            <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Выберите фото или перетащите</span>
            <span className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>PNG, JPG, до 5 MB</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
          </label>
        ) : (
          <img src={preview} alt="Preview" className="mb-3 max-h-48 w-full rounded-lg border object-contain" />
        )}

        <textarea
          className="mt-3 w-full rounded border px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
          rows={2}
          value={comment}
          onChange={e => setComment(e.target.value)}
          placeholder="Комментарий (необязательно)"
          onKeyDown={e => e.stopPropagation()}
        />

        <div className="mt-3 flex gap-2">
          <button
            className="flex-1 rounded bg-blue-500 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-40"
            disabled={!preview}
            onClick={() => preview && onSubmit(preview, comment)}
          >
            Отправить
          </button>
          <button className="rounded border px-4 py-2 text-sm hover:bg-[var(--bg-hover)]" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }} onClick={onCancel}>
            Отмена
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Teacher: review homework ──

export function HomeworkReviewModal({
  imageDataUrl,
  studentComment,
  onAddToBoard,
  onAccept,
  onRevision,
  onClose,
}: {
  imageDataUrl: string
  studentComment: string
  onAddToBoard: () => void
  onAccept: () => void
  onRevision: (comment: string) => void
  onClose: () => void
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const [revisionComment, setRevisionComment] = useState('')

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="w-[500px] rounded-xl p-6 shadow-2xl max-h-[80vh] overflow-y-auto" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onClick={e => e.stopPropagation()}>
        <h3 className="mb-3 text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>ДЗ от ученика</h3>

        <img src={imageDataUrl} alt="Homework" className="mb-3 max-h-64 w-full rounded-lg border object-contain" />

        {studentComment && (
          <p className="mb-3 rounded p-2 text-xs" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>{studentComment}</p>
        )}

        <div className="flex flex-wrap gap-2">
          <button className="rounded bg-blue-500 px-3 py-1.5 text-xs text-white hover:bg-blue-600" onClick={onAddToBoard}>
            На доску
          </button>
          <button className="rounded bg-green-500 px-3 py-1.5 text-xs text-white hover:bg-green-600" onClick={onAccept}>
            Принять
          </button>
          <div className="flex flex-1 gap-1">
            <input
              className="flex-1 rounded border px-2 py-1 text-xs focus:outline-none"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
              value={revisionComment}
              onChange={e => setRevisionComment(e.target.value)}
              placeholder="Комментарий..."
              onKeyDown={e => e.stopPropagation()}
            />
            <button className="rounded bg-amber-500 px-3 py-1.5 text-xs text-white hover:bg-amber-600" onClick={() => onRevision(revisionComment)}>
              Доработать
            </button>
          </div>
        </div>

        <button className="mt-3 w-full rounded py-1.5 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-muted)' }} onClick={onClose}>
          Закрыть
        </button>
      </div>
    </div>
  )
}
