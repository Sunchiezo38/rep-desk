import { useState, useEffect } from 'react'
import { LESSON_TEMPLATES, loadCustomTemplates } from './LessonTemplates'

export function LessonTemplateModal({ onClose, onSelect }: {
  onClose: () => void
  onSelect: (templateId: string) => void
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const [customTemplates] = useState(() => loadCustomTemplates())

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="max-h-[80vh] w-[520px] overflow-y-auto rounded-lg p-6 shadow-xl"
        style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
        onClick={e => e.stopPropagation()}
      >
        <h2 className="mb-4 text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
          Шаблоны уроков
        </h2>

        {/* Built-in templates */}
        <div className="grid grid-cols-2 gap-3">
          {LESSON_TEMPLATES.map(t => (
            <button
              key={t.id}
              className="flex flex-col items-start gap-1 rounded-lg border p-4 text-left transition-shadow hover:border-blue-400 hover:shadow-md"
              style={{ borderColor: 'var(--border)' }}
              onClick={() => { onSelect(t.id); onClose() }}
            >
              <div className="flex w-full items-center gap-2">
                <span className="text-xl">{t.icon}</span>
                <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{t.name}</span>
              </div>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{t.description}</span>
              <span className="mt-1 text-[10px]" style={{ color: 'var(--text-muted)' }}>
                {t.pages === 1 ? '1 страница' : `${t.pages} страницы`}
              </span>
            </button>
          ))}
        </div>

        {/* Custom templates */}
        {customTemplates.length > 0 && (
          <>
            <h3 className="mb-2 mt-5 text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
              Мои шаблоны
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {customTemplates.map(ct => (
                <button
                  key={ct.id}
                  className="flex flex-col items-start gap-1 rounded-lg border p-4 text-left transition-shadow hover:border-blue-400 hover:shadow-md"
                  style={{ borderColor: 'var(--border)' }}
                  onClick={() => { onSelect(`custom:${ct.id}`); onClose() }}
                >
                  <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{ct.name}</span>
                  <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    {new Date(ct.createdAt).toLocaleDateString()}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        <button
          className="mt-4 w-full rounded py-2 text-sm hover:bg-[var(--bg-hover)]"
          style={{ color: 'var(--text-muted)' }}
          onClick={onClose}
        >
          Закрыть
        </button>
      </div>
    </div>
  )
}
