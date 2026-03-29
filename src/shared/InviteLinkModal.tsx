import { useState } from 'react'
import { showToast } from './Toast'

export function InviteLinkModal({
  lessonId,
  onClose,
}: {
  lessonId: string
  onClose: () => void
}) {
  const [copied, setCopied] = useState(false)
  const url = `${window.location.origin}/?lesson=${lessonId}&role=student`

  const handleCopy = async () => {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    showToast('Ссылка скопирована!', 'success')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="w-96 rounded-lg bg-white p-6 shadow-xl"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="mb-3 text-lg font-semibold text-gray-800">
          Пригласить ученика
        </h2>
        <p className="mb-2 text-sm text-gray-500">
          Отправьте ссылку ученику:
        </p>
        <div className="mb-4 flex gap-2">
          <input
            className="flex-1 rounded border border-gray-300 bg-gray-50 px-3 py-2 text-xs text-gray-700"
            value={url}
            readOnly
            onFocus={e => e.target.select()}
          />
          <button
            className="shrink-0 rounded bg-blue-500 px-3 py-2 text-xs font-medium text-white hover:bg-blue-600"
            onClick={handleCopy}
          >
            {copied ? 'Скопировано!' : 'Копировать'}
          </button>
        </div>
        <button
          className="w-full rounded py-2 text-sm text-gray-500 hover:bg-gray-100"
          onClick={onClose}
        >
          Закрыть
        </button>
      </div>
    </div>
  )
}
