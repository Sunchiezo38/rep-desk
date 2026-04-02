import { useState, useRef, useCallback, useEffect } from 'react'

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5 MB

export function HomeworkCheckerModal({
  onClose,
  onSetBackground,
}: {
  onClose: () => void
  onSetBackground: (dataUrl: string | undefined) => void
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const processFile = useCallback((file: File) => {
    setError(null)
    if (!file.type.startsWith('image/')) {
      setError('Только изображения (PNG, JPG, WEBP и т.д.)')
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      setError('Файл слишком большой (макс. 5 МБ)')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setPreview(reader.result as string)
    }
    reader.onerror = () => {
      setError('Не удалось прочитать файл')
    }
    reader.readAsDataURL(file)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) processFile(file)
    },
    [processFile],
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
  }, [])

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) processFile(file)
    },
    [processFile],
  )

  const handleSetBackground = () => {
    if (preview) {
      onSetBackground(preview)
      onClose()
    }
  }

  const handleRemoveBackground = () => {
    onSetBackground(undefined)
    onClose()
  }

  const btnPrimary =
    'rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed'
  const btnSecondary =
    'rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-[var(--bg-hover)]'

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-lg bg-[var(--bg-secondary,#fff)] p-6 shadow-xl max-h-[80vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary,#1f2937)]">
          Проверка домашнего задания
        </h2>

        <p className="mb-3 text-sm text-[var(--text-secondary,#6b7280)]">
          Загрузите фото работы ученика. Изображение станет фоном доски, и вы сможете
          рисовать поверх него пометки, а затем экспортировать результат.
        </p>

        {/* Drop zone */}
        <div
          className={`relative mb-4 flex min-h-[160px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors ${
            dragging
              ? 'border-blue-500'
              : 'hover:border-gray-400'
          }`}
          style={{ borderColor: dragging ? undefined : 'var(--border)' }}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
        >
          {preview ? (
            <img
              src={preview}
              alt="Preview"
              className="max-h-[280px] max-w-full rounded object-contain p-2"
            />
          ) : (
            <>
              <svg
                className="mb-2 h-10 w-10 text-[var(--text-secondary,#9ca3af)]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                />
              </svg>
              <span className="text-sm text-[var(--text-secondary,#6b7280)]">
                Перетащите изображение сюда или нажмите для выбора
              </span>
              <span className="mt-1 text-xs text-[var(--text-secondary,#9ca3af)]">
                PNG, JPG, WEBP — до 5 МБ
              </span>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {error && (
          <p className="mb-3 text-sm text-red-500">{error}</p>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between gap-2">
          <button className={btnSecondary} style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }} onClick={handleRemoveBackground}>
            Убрать фон
          </button>
          <div className="flex gap-2">
            <button className={btnSecondary} style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }} onClick={onClose}>
              Отмена
            </button>
            <button
              className={btnPrimary}
              disabled={!preview}
              onClick={handleSetBackground}
            >
              Установить как фон
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
