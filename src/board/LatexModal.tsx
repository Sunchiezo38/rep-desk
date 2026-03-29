import { useRef, useState } from 'react'
import katex from 'katex'

interface LatexModalProps {
  onInsert: (latex: string) => void
  onCancel: () => void
}

const TEMPLATES = [
  { label: '\\frac{}{}', insert: '\\frac{}{}', cursorOffset: 6 },
  { label: '\\sqrt{}', insert: '\\sqrt{}', cursorOffset: 6 },
  { label: 'x^{2}', insert: 'x^{2}', cursorOffset: 5 },
  { label: '\\int_{a}^{b}', insert: '\\int_{a}^{b}', cursorOffset: 12 },
  { label: '\\sum_{i=1}^{n}', insert: '\\sum_{i=1}^{n}', cursorOffset: 14 },
  { label: '\\lim_{x \\to \\infty}', insert: '\\lim_{x \\to \\infty}', cursorOffset: 20 },
]

export function LatexModal({ onInsert, onCancel }: LatexModalProps) {
  const [latex, setLatex] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const insertTemplate = (template: string) => {
    const ta = textareaRef.current
    if (!ta) return
    const start = ta.selectionStart
    const end = ta.selectionEnd
    const before = latex.slice(0, start)
    const after = latex.slice(end)
    const newValue = before + template + after
    setLatex(newValue)
    requestAnimationFrame(() => {
      ta.focus()
      const cursorPos = start + template.length
      ta.selectionStart = cursorPos
      ta.selectionEnd = cursorPos
    })
  }

  let previewHtml = ''
  if (latex.trim()) {
    try {
      previewHtml = katex.renderToString(latex, {
        throwOnError: false,
        displayMode: true,
      })
    } catch {
      previewHtml = '<span style="color:#e53935">Invalid LaTeX</span>'
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
      onPointerDown={e => {
        e.stopPropagation()
        if (e.target === e.currentTarget) onCancel()
      }}
      onKeyDown={e => e.stopPropagation()}
    >
      <div
        className="w-full max-w-lg rounded-lg bg-white p-4 shadow-xl"
        onPointerDown={e => e.stopPropagation()}
      >
        <h3 className="mb-2 text-sm font-medium text-gray-700">
          Вставить формулу
        </h3>
        <textarea
          ref={textareaRef}
          className="mb-2 w-full rounded border border-gray-600 p-2 font-mono text-sm focus:border-blue-400 focus:outline-none"
          style={{ backgroundColor: '#1e1e1e', color: '#ffffff' }}
          rows={3}
          value={latex}
          onChange={e => setLatex(e.target.value)}
          placeholder={'e.g. \\frac{-b \\pm \\sqrt{D}}{2a}'}
          autoFocus
          onKeyDown={e => {
            e.stopPropagation()
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              if (latex.trim()) onInsert(latex.trim())
            } else if (e.key === 'Escape') {
              onCancel()
            }
          }}
        />
        <div className="mb-2 flex flex-wrap gap-1">
          {TEMPLATES.map(t => (
            <button
              key={t.label}
              type="button"
              className="rounded border border-gray-300 bg-gray-50 px-2 py-1 font-mono text-xs text-gray-700 hover:bg-gray-100"
              onClick={() => insertTemplate(t.insert)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div
          className="mb-3 flex min-h-12 items-center justify-center overflow-auto rounded border border-gray-200 bg-white p-3"
          dangerouslySetInnerHTML={{
            __html:
              previewHtml ||
              '<span class="text-gray-400 text-sm">Preview</span>',
          }}
        />
        <div className="flex justify-end gap-2">
          <button
            className="rounded px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100"
            onClick={onCancel}
          >
            Отмена
          </button>
          <button
            className="rounded bg-blue-500 px-3 py-1.5 text-sm text-white hover:bg-blue-600 disabled:opacity-40"
            disabled={!latex.trim()}
            onClick={() => onInsert(latex.trim())}
          >
            Вставить
          </button>
        </div>
      </div>
    </div>
  )
}
