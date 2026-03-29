import { useState } from 'react'
import { showToast } from '../shared/Toast'

// ── Student: upload homework ──

export function HomeworkUploadModal({
  onSubmit,
  onCancel,
}: {
  onSubmit: (dataUrl: string, comment: string) => void
  onCancel: () => void
}) {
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
      <div className="w-[400px] rounded-xl bg-white p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
        <h3 className="mb-3 text-lg font-semibold text-gray-800">Отправить ДЗ</h3>

        {!preview ? (
          <label className="flex h-40 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-400 hover:bg-blue-50">
            <span className="text-sm text-gray-500">Выберите фото или перетащите</span>
            <span className="mt-1 text-xs text-gray-400">PNG, JPG, до 5 MB</span>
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
          className="mt-3 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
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
          <button className="rounded border px-4 py-2 text-sm text-gray-600 hover:bg-gray-50" onClick={onCancel}>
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
  const [revisionComment, setRevisionComment] = useState('')

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="w-[500px] rounded-xl bg-white p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
        <h3 className="mb-3 text-lg font-semibold text-gray-800">ДЗ от ученика</h3>

        <img src={imageDataUrl} alt="Homework" className="mb-3 max-h-64 w-full rounded-lg border object-contain" />

        {studentComment && (
          <p className="mb-3 rounded bg-gray-50 p-2 text-xs text-gray-600">{studentComment}</p>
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
              className="flex-1 rounded border border-gray-300 px-2 py-1 text-xs focus:outline-none"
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

        <button className="mt-3 w-full rounded py-1.5 text-xs text-gray-500 hover:bg-gray-100" onClick={onClose}>
          Закрыть
        </button>
      </div>
    </div>
  )
}
