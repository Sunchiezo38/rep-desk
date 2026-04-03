import { useState, useEffect } from 'react'
import { showToast } from './Toast'

export function InviteLinkModal({
  lessonId,
  onClose,
}: {
  lessonId: string
  onClose: () => void
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const [copied, setCopied] = useState(false)
  const link = `${window.location.origin}/?lesson=${lessonId}&role=student`

  const handleCopy = async () => {
    await navigator.clipboard.writeText(link)
    setCopied(true)
    showToast('Ссылка скопирована!', 'success')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-96 rounded-xl p-6 shadow-2xl max-h-[80vh] overflow-y-auto"
        style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
        onClick={e => e.stopPropagation()}
      >
        <h2 className="mb-1 text-lg font-semibold">
          Пригласить ученика
        </h2>
        <p className="mb-3 text-sm" style={{ color: 'var(--text-muted)' }}>
          Отправьте ссылку ученику
        </p>

        {/* Link textarea */}
        <textarea
          className="mb-3 w-full resize-none rounded border px-3 py-2 text-xs"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
          rows={2}
          readOnly
          value={link}
          onClick={e => (e.target as HTMLTextAreaElement).select()}
        />

        {/* Copy button */}
        <button
          className="mb-4 w-full rounded-lg py-2.5 text-sm font-medium text-white transition-colors"
          style={{ backgroundColor: copied ? '#059669' : 'var(--accent)' }}
          onClick={handleCopy}
        >
          {copied ? '✓ Скопировано!' : '📋 Копировать'}
        </button>

        {/* Share buttons */}
        <div className="mb-4 flex gap-2">
          <button
            className="flex-1 rounded bg-green-500 py-2 text-xs font-medium text-white hover:bg-green-600"
            onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`Привет! Подключайся к уроку: ${link}`)}`)}
          >
            📱 WhatsApp
          </button>
          <button
            className="flex-1 rounded bg-blue-400 py-2 text-xs font-medium text-white hover:bg-blue-500"
            onClick={() => window.open(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent('Подключайся к уроку')}`)}
          >
            ✈️ Telegram
          </button>
        </div>

        {/* QR code — always visible */}
        <div className="mb-4 flex flex-col items-center gap-2">
          <img
            src={'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=' + encodeURIComponent(link)}
            alt="QR"
            className="mx-auto rounded"
            style={{ padding: 8, backgroundColor: '#fff', borderRadius: 12 }}
          />
          <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Сканируйте для подключения</span>
        </div>

        <button
          className="w-full rounded py-2 text-sm"
          style={{ color: 'var(--text-secondary)' }}
          onClick={onClose}
        >
          Закрыть
        </button>
      </div>
    </div>
  )
}
