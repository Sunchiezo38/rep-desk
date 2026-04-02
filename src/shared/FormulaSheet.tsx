import { useMemo, useEffect } from 'react'
import katex from 'katex'
import type { BoardState } from '../board/BoardState'

interface FormulaEntry {
  pageNumber: number
  latex: string
}

function collectFormulas(boardState: BoardState): FormulaEntry[] {
  const formulas: FormulaEntry[] = []
  for (const page of boardState.getPages()) {
    // LaTeX objects
    for (const obj of page.latexObjects) {
      formulas.push({ pageNumber: page.pageNumber, latex: obj.latex })
    }
    // Extract $...$ from text objects
    for (const text of page.texts) {
      const matches = text.text.matchAll(/\$([^$]+)\$/g)
      for (const m of matches) {
        formulas.push({ pageNumber: page.pageNumber, latex: m[1] })
      }
    }
  }
  return formulas
}

function renderLatex(tex: string): string {
  try {
    return katex.renderToString(tex, { throwOnError: false })
  } catch {
    return `<code>${tex}</code>`
  }
}

export function FormulaSheetModal({
  boardState,
  onClose,
}: {
  boardState: BoardState
  onClose: () => void
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const formulas = useMemo(() => collectFormulas(boardState), [boardState])

  const grouped = useMemo(() => {
    const map = new Map<number, string[]>()
    for (const f of formulas) {
      const list = map.get(f.pageNumber) ?? []
      list.push(f.latex)
      map.set(f.pageNumber, list)
    }
    return map
  }, [formulas])

  const handleCopy = async () => {
    const text = formulas.map(f => f.latex).join('\n')
    await navigator.clipboard.writeText(text)
  }

  const handleDownload = () => {
    let html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Формулы</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
<style>body{font-family:sans-serif;max-width:600px;margin:40px auto;padding:0 20px}h2{border-bottom:1px solid #eee;padding-bottom:4px}li{margin:8px 0}</style>
</head><body><h1>Формулы урока</h1>`
    for (const [pn, list] of grouped) {
      html += `<h2>Страница ${pn}</h2><ul>`
      for (const tex of list) html += `<li>${renderLatex(tex)}</li>`
      html += '</ul>'
    }
    html += '</body></html>'
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'formulas.html'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="max-h-[80vh] w-[450px] overflow-y-auto rounded-lg p-6" style={{ backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow)' }} onClick={e => e.stopPropagation()}>
        <h2 className="mb-4 text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Формулы урока</h2>

        {formulas.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Формул не найдено</p>
        ) : (
          <div className="space-y-4">
            {Array.from(grouped.entries()).map(([pn, list]) => (
              <div key={pn}>
                <h3 className="mb-1 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Страница {pn}</h3>
                <ul className="space-y-1">
                  {list.map((tex, i) => (
                    <li key={i} className="rounded p-2" style={{ backgroundColor: 'var(--bg-secondary)' }} dangerouslySetInnerHTML={{ __html: renderLatex(tex) }} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 flex gap-2">
          <button className="flex-1 rounded border px-3 py-2 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-secondary)', borderColor: 'var(--border)' }} onClick={handleDownload}>
            Скачать
          </button>
          <button className="flex-1 rounded border px-3 py-2 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-secondary)', borderColor: 'var(--border)' }} onClick={handleCopy}>
            Копировать LaTeX
          </button>
        </div>
        <button className="mt-2 w-full rounded py-2 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-muted)' }} onClick={onClose}>
          Закрыть
        </button>
      </div>
    </div>
  )
}
