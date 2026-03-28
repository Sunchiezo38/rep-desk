import { useState } from 'react'
import katex from 'katex'

interface LatexModalProps {
  onInsert: (latex: string) => void
  onCancel: () => void
}

export function LatexModal({ onInsert, onCancel }: LatexModalProps) {
  const [latex, setLatex] = useState('')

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
        // Backdrop click closes modal
        if (e.target === e.currentTarget) onCancel()
      }}
      onKeyDown={e => e.stopPropagation()}
    >
      <div
        className="w-96 rounded-lg bg-white p-4 shadow-xl"
        onPointerDown={e => e.stopPropagation()}
      >
        <h3 className="mb-2 text-sm font-medium text-gray-700">
          Insert Formula
        </h3>
        <textarea
          className="mb-2 w-full rounded border border-gray-300 p-2 font-mono text-sm focus:border-blue-400 focus:outline-none"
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
        <div
          className="mb-3 flex min-h-12 items-center justify-center overflow-auto rounded border border-gray-200 p-3"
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
            Cancel
          </button>
          <button
            className="rounded bg-blue-500 px-3 py-1.5 text-sm text-white hover:bg-blue-600 disabled:opacity-40"
            disabled={!latex.trim()}
            onClick={() => onInsert(latex.trim())}
          >
            Insert
          </button>
        </div>
      </div>
    </div>
  )
}
