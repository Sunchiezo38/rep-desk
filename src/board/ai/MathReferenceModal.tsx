import { useState, useMemo, useRef, useEffect } from 'react'
import { MATH_TOPICS, MATH_CATEGORIES, type MathTopic } from './MathReference'
import katex from 'katex'

function RenderedLatex({ latex }: { latex: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (ref.current) {
      try {
        katex.render(latex, ref.current, { throwOnError: false, displayMode: false })
      } catch {
        ref.current.textContent = latex
      }
    }
  }, [latex])
  return <span ref={ref} />
}

export function MathReferenceModal({ onClose, onInsertLatex }: { onClose: () => void; onInsertLatex?: (latex: string) => void }) {
  const [search, setSearch] = useState('')
  const [selectedTopic, setSelectedTopic] = useState<MathTopic | null>(null)

  const filtered = useMemo(() => {
    if (!search.trim()) return MATH_TOPICS
    const q = search.toLowerCase()
    return MATH_TOPICS.filter(t =>
      t.name.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      t.formulas.some(f => f.name.toLowerCase().includes(q))
    )
  }, [search])

  const grouped = useMemo(() => {
    const map = new Map<string, MathTopic[]>()
    for (const cat of MATH_CATEGORIES) {
      const topics = filtered.filter(t => t.category === cat)
      if (topics.length > 0) map.set(cat, topics)
    }
    return map
  }, [filtered])

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-[560px] max-h-[80vh] overflow-hidden rounded-xl shadow-2xl flex flex-col" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onClick={e => e.stopPropagation()}>
        <div className="p-4 pb-0">
          <h2 className="mb-3 text-lg font-bold">📖 Справочник формул</h2>
          <input
            className="mb-3 w-full rounded border px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
            placeholder="Поиск по темам и формулам..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => { e.stopPropagation(); if (e.key === 'Escape') { if (selectedTopic) setSelectedTopic(null); else onClose() } }}
            autoFocus
          />
        </div>
        <div className="flex-1 overflow-y-auto px-4 pb-4">
          {selectedTopic ? (
            <div>
              <button className="mb-3 text-xs hover:underline" style={{ color: 'var(--accent)' }} onClick={() => setSelectedTopic(null)}>&larr; Назад к списку</button>
              <h3 className="mb-2 text-base font-bold">{selectedTopic.name}</h3>
              <div className="mb-3 text-xs" style={{ color: 'var(--text-muted)' }}>{selectedTopic.category}</div>
              {selectedTopic.formulas.map((f, i) => (
                <div key={i} className="mb-2 flex items-center justify-between rounded-lg p-2" style={{ backgroundColor: 'var(--bg-secondary)' }}>
                  <div>
                    <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{f.name}</div>
                    <div className="mt-1"><RenderedLatex latex={f.latex} /></div>
                  </div>
                  {onInsertLatex && (
                    <button className="ml-2 shrink-0 rounded px-2 py-1 text-[10px] text-white" style={{ backgroundColor: 'var(--accent)' }}
                      onClick={() => { onInsertLatex(f.latex); onClose() }}>
                      Вставить
                    </button>
                  )}
                </div>
              ))}
              {selectedTopic.tips.length > 0 && (
                <div className="mt-3">
                  <div className="mb-1 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Подсказки:</div>
                  {selectedTopic.tips.map((tip, i) => (
                    <div key={i} className="mb-1 text-xs" style={{ color: 'var(--text-secondary)' }}>• {tip}</div>
                  ))}
                </div>
              )}
              {selectedTopic.examples.length > 0 && (
                <div className="mt-3">
                  <div className="mb-1 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Примеры:</div>
                  {selectedTopic.examples.map((ex, i) => (
                    <div key={i} className="mb-2 rounded p-2 text-xs" style={{ backgroundColor: 'var(--bg-secondary)' }}>
                      <div style={{ color: 'var(--text-primary)' }}><strong>Задача:</strong> {ex.problem}</div>
                      <div style={{ color: 'var(--text-secondary)' }}><strong>Решение:</strong> {ex.solution}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              {Array.from(grouped.entries()).map(([cat, topics]) => (
                <div key={cat} className="mb-3">
                  <div className="mb-1 text-xs font-bold uppercase" style={{ color: 'var(--text-muted)' }}>{cat}</div>
                  {topics.map(t => (
                    <div
                      key={t.id}
                      className="mb-1 cursor-pointer rounded-lg px-3 py-2 text-sm hover:bg-[var(--bg-hover)]"
                      style={{ color: 'var(--text-primary)' }}
                      onClick={() => setSelectedTopic(t)}
                    >
                      {t.name} <span className="text-xs" style={{ color: 'var(--text-muted)' }}>({t.formulas.length} формул)</span>
                    </div>
                  ))}
                </div>
              ))}
              {grouped.size === 0 && (
                <div className="py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>Ничего не найдено</div>
              )}
            </>
          )}
        </div>
        <div className="border-t p-3" style={{ borderColor: 'var(--border)' }}>
          <button className="w-full rounded-lg py-2 text-xs" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }} onClick={onClose}>Закрыть</button>
        </div>
      </div>
    </div>
  )
}
