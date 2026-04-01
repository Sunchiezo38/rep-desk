import { useState } from 'react'
import { LESSON_TEMPLATES, loadCustomTemplates } from './LessonTemplates'

export function LessonTemplateModal({ onClose, onSelect }: {
  onClose: () => void
  onSelect: (templateId: string) => void
}) {
  const [customTemplates] = useState(() => loadCustomTemplates())

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="max-h-[80vh] w-[520px] overflow-y-auto rounded-lg bg-white p-6 shadow-xl"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Шаблоны уроков
        </h2>

        {/* Built-in templates */}
        <div className="grid grid-cols-2 gap-3">
          {LESSON_TEMPLATES.map(t => (
            <button
              key={t.id}
              className="flex flex-col items-start gap-1 rounded-lg border border-gray-200 p-4 text-left transition-shadow hover:border-blue-400 hover:shadow-md"
              onClick={() => { onSelect(t.id); onClose() }}
            >
              <div className="flex w-full items-center gap-2">
                <span className="text-xl">{t.icon}</span>
                <span className="text-sm font-medium text-gray-700">{t.name}</span>
              </div>
              <span className="text-xs text-gray-400">{t.description}</span>
              <span className="mt-1 text-[10px] text-gray-300">
                {t.pages === 1 ? '1 страница' : `${t.pages} страницы`}
              </span>
            </button>
          ))}
        </div>

        {/* Custom templates */}
        {customTemplates.length > 0 && (
          <>
            <h3 className="mb-2 mt-5 text-sm font-medium text-gray-600">
              Мои шаблоны
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {customTemplates.map(ct => (
                <button
                  key={ct.id}
                  className="flex flex-col items-start gap-1 rounded-lg border border-gray-200 p-4 text-left transition-shadow hover:border-blue-400 hover:shadow-md"
                  onClick={() => { onSelect(`custom:${ct.id}`); onClose() }}
                >
                  <span className="text-sm font-medium text-gray-700">{ct.name}</span>
                  <span className="text-[10px] text-gray-300">
                    {new Date(ct.createdAt).toLocaleDateString()}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        <button
          className="mt-4 w-full rounded py-2 text-sm text-gray-500 hover:bg-gray-100"
          onClick={onClose}
        >
          Закрыть
        </button>
      </div>
    </div>
  )
}
