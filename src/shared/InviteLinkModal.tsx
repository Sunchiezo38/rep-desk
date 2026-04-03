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
  const [showQR, setShowQR] = useState(false)
  const url = `${window.location.origin}/?lesson=${lessonId}&role=student`
  const inviteUrl = url

  const handleCopy = async () => {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    showToast('Ссылка скопирована!', 'success')
    setTimeout(() => setCopied(false), 2000)
  }

  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(inviteUrl)}`
  const qrSrcLarge = `https://api.qrserver.com/v1/create-qr-code/?size=512x512&data=${encodeURIComponent(inviteUrl)}`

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
        <h2 className="mb-3 text-lg font-semibold">
          Пригласить ученика
        </h2>
        <p className="mb-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Отправьте ссылку ученику:
        </p>
        <div className="mb-4 flex gap-2">
          <input
            className="flex-1 rounded border px-3 py-2 text-xs"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
            value={url}
            readOnly
            onFocus={e => e.target.select()}
          />
          <button
            className="shrink-0 rounded-lg px-3 py-2 text-xs font-medium text-white transition-colors"
            style={{ backgroundColor: 'var(--accent)' }}
            onClick={handleCopy}
          >
            {copied ? 'Скопировано!' : 'Копировать'}
          </button>
        </div>
        <div className="mb-3 flex gap-2">
          <button
            className="flex-1 rounded bg-green-500 py-2 text-xs font-medium text-white hover:bg-green-600"
            onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`Привет! Подключайся к уроку: ${url}`)}`)}
          >
            📱 WhatsApp
          </button>
          <button
            className="flex-1 rounded bg-blue-400 py-2 text-xs font-medium text-white hover:bg-blue-500"
            onClick={() => window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent('Подключайся к уроку')}`)}
          >
            ✈️ Telegram
          </button>
        </div>
        <button
          className="mb-3 w-full rounded border py-2 text-xs font-medium"
          style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}
          onClick={() => setShowQR(v => !v)}
        >
          {showQR ? '📱 Скрыть QR' : '📱 Показать QR'}
        </button>
        {showQR && (
          <div className="mb-3 flex flex-col items-center gap-3">
            <img
              src={qrSrc}
              alt="QR код приглашения"
              width={256}
              height={256}
              style={{ borderRadius: 12, padding: 8, backgroundColor: '#fff' }}
            />
            <button
              className="rounded bg-purple-500 px-4 py-2 text-xs font-medium text-white hover:bg-purple-600"
              onClick={() => window.open(qrSrcLarge, '_blank', 'width=560,height=560')}
            >
              Показать на проекторе
            </button>
          </div>
        )}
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
