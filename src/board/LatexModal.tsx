import { useRef, useState } from 'react'
import katex from 'katex'

interface LatexModalProps {
  onInsert: (latex: string) => void
  onCancel: () => void
}

interface Template {
  label: string
  insert: string
  category: 'basic' | 'algebra' | 'geometry' | 'advanced'
}

const TEMPLATES: Template[] = [
  // Базовые
  { label: 'Дробь', insert: '\\frac{a}{b}', category: 'basic' },
  { label: 'Степень', insert: 'a^{2}', category: 'basic' },
  { label: 'Корень', insert: '\\sqrt{a}', category: 'basic' },
  { label: 'Корень n', insert: '\\sqrt[n]{a}', category: 'basic' },
  // Алгебра
  { label: 'Линейное', insert: 'ax+b=0', category: 'algebra' },
  { label: 'Квадратное', insert: 'ax^2+bx+c=0', category: 'algebra' },
  { label: 'Дискриминант', insert: 'D=b^2-4ac', category: 'algebra' },
  { label: 'Корни', insert: 'x_{1,2}=\\frac{-b\\pm\\sqrt{D}}{2a}', category: 'algebra' },
  { label: '(a+b)²', insert: '(a+b)^2=a^2+2ab+b^2', category: 'algebra' },
  { label: '(a-b)²', insert: '(a-b)^2=a^2-2ab+b^2', category: 'algebra' },
  { label: 'a²-b²', insert: 'a^2-b^2=(a-b)(a+b)', category: 'algebra' },
  { label: 'Пропорция', insert: '\\frac{a}{b}=\\frac{c}{d}', category: 'algebra' },
  // Геометрия
  { label: 'S прямоуг.', insert: 'S=ab', category: 'geometry' },
  { label: 'S треуг.', insert: 'S=\\frac{1}{2}ah', category: 'geometry' },
  { label: 'S круга', insert: 'S=\\pi r^2', category: 'geometry' },
  { label: 'P прямоуг.', insert: 'P=2(a+b)', category: 'geometry' },
  { label: 'Пифагор', insert: 'c^2=a^2+b^2', category: 'geometry' },
  { label: 'V параллел.', insert: 'V=abc', category: 'geometry' },
  // Анализ
  { label: 'Сумма', insert: '\\sum_{i=1}^{n}', category: 'advanced' },
  { label: 'Интеграл', insert: '\\int_{a}^{b}', category: 'advanced' },
  { label: 'Предел', insert: '\\lim_{x\\to\\infty}', category: 'advanced' },
  { label: 'Матрица', insert: '\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}', category: 'advanced' },
]

const CATEGORY_LABELS: Record<string, string> = {
  basic: 'Базовые',
  algebra: 'Алгебра',
  geometry: 'Геометрия',
  advanced: 'Анализ',

}

const CATEGORY_SEARCH_KEYWORDS: Record<string, string[]> = {
  basic: ['базовые', 'основные', 'дробь', 'степень', 'корень'],
  algebra: ['алгебра', 'уравнение', 'формула', 'квадратное'],
  geometry: ['геометрия', 'площадь', 'периметр', 'объём', 'теорема'],
  advanced: ['анализ', 'интеграл', 'предел', 'сумма', 'матрица'],
}

function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem('favorite_formulas')
    if (raw) return JSON.parse(raw) as string[]
  } catch { /* ignore */ }
  return []
}

function saveFavorites(favs: string[]) {
  localStorage.setItem('favorite_formulas', JSON.stringify(favs))
}

export function LatexModal({ onInsert, onCancel }: LatexModalProps) {
  const [latex, setLatex] = useState('')
  const [search, setSearch] = useState('')
  const [favorites, setFavorites] = useState<string[]>(loadFavorites)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const toggleFavorite = (formula: string) => {
    setFavorites(prev => {
      const next = prev.includes(formula) ? prev.filter(f => f !== formula) : [...prev, formula]
      saveFavorites(next)
      return next
    })
  }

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onPointerDown={e => {
        e.stopPropagation()
        if (e.target === e.currentTarget) onCancel()
      }}
      onKeyDown={e => e.stopPropagation()}
    >
      <div
        className="w-full max-w-lg rounded-xl p-5 shadow-2xl max-h-[80vh] overflow-y-auto"
        style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
        onPointerDown={e => e.stopPropagation()}
      >
        <h3 className="mb-2 text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
          Вставить формулу
        </h3>
        {/* Math symbol keyboard */}
        <div className="mb-2">
          <div className="flex flex-wrap gap-1 mb-1">
            {['\u03C0','\u221E','\u2260','\u2264','\u2265','\u00B1','\u00F7','\u00D7','\u2192','\u21D2'].map(sym => (
              <button
                key={sym}
                type="button"
                className="flex items-center justify-center rounded border transition-colors hover:bg-[var(--bg-hover)]"
                style={{ width: 24, height: 24, fontFamily: 'monospace', fontSize: 12, borderColor: 'var(--border)', color: 'var(--text-primary)' }}
                onClick={() => insertTemplate(sym)}
                title={sym}
              >{sym}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1">
            {['\u03B1','\u03B2','\u03B3','\u03B4','\u03B8','\u03C6','\u03A3','\u0394','\u2208','\u2205'].map(sym => (
              <button
                key={sym}
                type="button"
                className="flex items-center justify-center rounded border transition-colors hover:bg-[var(--bg-hover)]"
                style={{ width: 24, height: 24, fontFamily: 'monospace', fontSize: 12, borderColor: 'var(--border)', color: 'var(--text-primary)' }}
                onClick={() => insertTemplate(sym)}
                title={sym}
              >{sym}</button>
            ))}
          </div>
        </div>
        <textarea
          ref={textareaRef}
          className="mb-2 w-full rounded border p-2 font-mono text-sm focus:border-blue-400 focus:outline-none"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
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
        <input
          className="mb-2 w-full rounded border px-2 py-1.5 text-xs focus:border-blue-400 focus:outline-none"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
          placeholder="Поиск: дискриминант, пифагор, дробь..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.stopPropagation()}
        />
        <div className="mb-2 max-h-52 overflow-y-auto">
          {/* Favorites section */}
          {!search && (
            <div className="mb-2">
              <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>⭐ Избранное</div>
              {favorites.length === 0 ? (
                <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Нажмите ⭐ чтобы добавить</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {favorites.map((f, idx) => {
                    let fHtml = ''
                    try { fHtml = katex.renderToString(f, { throwOnError: false }) } catch { fHtml = f }
                    return (
                      <button
                        key={`fav-${idx}`}
                        type="button"
                        className="flex flex-col items-center justify-center rounded-lg border px-1 py-1 transition-colors hover:bg-[var(--bg-hover)] hover:shadow-sm"
                        style={{ borderColor: 'var(--border)', color: 'var(--text-primary)', width: 60, minHeight: 48 }}
                        onClick={() => insertTemplate(f)}
                        title={f}
                      >
                        <span className="overflow-hidden text-center" style={{ fontSize: 11, maxWidth: 56, maxHeight: 28 }} dangerouslySetInnerHTML={{ __html: fHtml }} />
                        <span className="mt-0.5 truncate text-center" style={{ fontSize: 8, color: '#f59e0b', maxWidth: 56 }}>⭐</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}
          {(['basic', 'algebra', 'geometry', 'advanced'] as const).map(cat => {
            const s = search.toLowerCase()
            const catKeywords = CATEGORY_SEARCH_KEYWORDS[cat] || []
            const catMatch = s && catKeywords.some(kw => kw.includes(s))
            const filtered = TEMPLATES.filter(t => t.category === cat && (!search || catMatch || t.label.toLowerCase().includes(s) || t.insert.toLowerCase().includes(s) || CATEGORY_LABELS[cat].toLowerCase().includes(s)))
            if (filtered.length === 0) return null
            return (
              <div key={cat} className="mb-2">
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{CATEGORY_LABELS[cat]}</div>
                <div className="flex flex-wrap gap-1.5">
                  {filtered.map(t => {
                    let html = ''
                    try { html = katex.renderToString(t.insert, { throwOnError: false }) } catch { html = t.insert }
                    const isFav = favorites.includes(t.insert)
                    return (
                      <div key={t.label} className="relative">
                        <button
                          type="button"
                          className="flex flex-col items-center justify-center rounded-lg border px-1 py-1 transition-colors hover:bg-[var(--bg-hover)] hover:shadow-sm"
                          style={{ borderColor: 'var(--border)', color: 'var(--text-primary)', width: 60, minHeight: 48 }}
                          onClick={() => insertTemplate(t.insert)}
                          title={t.insert}
                        >
                          <span className="overflow-hidden text-center" style={{ fontSize: 11, maxWidth: 56, maxHeight: 28 }} dangerouslySetInnerHTML={{ __html: html }} />
                          <span className="mt-0.5 truncate text-center" style={{ fontSize: 8, color: 'var(--text-muted)', maxWidth: 56 }}>{t.label}</span>
                        </button>
                        <button
                          type="button"
                          className="absolute -top-1 -right-1 text-[10px] leading-none"
                          style={{ color: isFav ? '#f59e0b' : 'var(--text-muted)' }}
                          onClick={e => { e.stopPropagation(); toggleFavorite(t.insert) }}
                          title={isFav ? 'Убрать из избранного' : 'В избранное'}
                        >{isFav ? '⭐' : '☆'}</button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
          {search && TEMPLATES.filter(t => {
            const s = search.toLowerCase()
            const catKeywords = CATEGORY_SEARCH_KEYWORDS[t.category] || []
            return t.label.toLowerCase().includes(s) || t.insert.toLowerCase().includes(s) || CATEGORY_LABELS[t.category].toLowerCase().includes(s) || catKeywords.some(kw => kw.includes(s))
          }).length === 0 && (
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Ничего не найдено. Введите формулу вручную</p>
          )}
        </div>
        <div
          className="mb-3 flex min-h-12 items-center justify-center overflow-auto rounded border p-3"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
          dangerouslySetInnerHTML={{
            __html:
              previewHtml ||
              `<span style="color:var(--text-muted);font-size:0.875rem">Preview</span>`,
          }}
        />
        <div className="flex justify-end gap-2">
          <button
            className="rounded px-3 py-1.5 text-sm hover:bg-[var(--bg-hover)]"
            style={{ color: 'var(--text-secondary)' }}
            onClick={onCancel}
          >
            Отмена
          </button>
          <button
            className="rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors disabled:opacity-40"
            style={{ backgroundColor: 'var(--accent)' }}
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
