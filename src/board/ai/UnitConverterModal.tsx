import { useState, useMemo } from 'react'
import { UNIT_CATEGORIES, convert } from './UnitConverter'

export function UnitConverterModal({ onClose, onInsertLatex }: { onClose: () => void; onInsertLatex?: (latex: string) => void }) {
  const [categoryId, setCategoryId] = useState(UNIT_CATEGORIES[0].id)
  const [fromUnit, setFromUnit] = useState(UNIT_CATEGORIES[0].units[0].id)
  const [toUnit, setToUnit] = useState(UNIT_CATEGORIES[0].units[1].id)
  const [value, setValue] = useState('')

  const category = UNIT_CATEGORIES.find(c => c.id === categoryId)!

  const handleCategoryChange = (id: string) => {
    setCategoryId(id)
    const cat = UNIT_CATEGORIES.find(c => c.id === id)!
    setFromUnit(cat.units[0].id)
    setToUnit(cat.units.length > 1 ? cat.units[1].id : cat.units[0].id)
  }

  const result = useMemo(() => {
    const num = parseFloat(value)
    if (isNaN(num)) return null
    try {
      return convert(num, fromUnit, toUnit, categoryId)
    } catch {
      return null
    }
  }, [value, fromUnit, toUnit, categoryId])

  const fromName = category.units.find(u => u.id === fromUnit)?.name ?? fromUnit
  const toName = category.units.find(u => u.id === toUnit)?.name ?? toUnit

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-[440px] max-h-[80vh] overflow-y-auto rounded-xl p-6 shadow-2xl" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onClick={e => e.stopPropagation()}>
        <h2 className="mb-4 text-lg font-bold">🔄 Конвертер единиц</h2>
        <select
          className="mb-3 w-full rounded border px-3 py-2 text-sm"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
          value={categoryId}
          onChange={e => handleCategoryChange(e.target.value)}
        >
          {UNIT_CATEGORIES.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <div className="mb-3 flex items-center gap-2">
          <input
            className="w-24 rounded border px-3 py-2 text-sm font-mono"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
            type="number"
            step="any"
            placeholder="Значение"
            value={value}
            onChange={e => setValue(e.target.value)}
            onKeyDown={e => { e.stopPropagation(); if (e.key === 'Escape') onClose() }}
            autoFocus
          />
          <select
            className="flex-1 rounded border px-2 py-2 text-sm"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
            value={fromUnit}
            onChange={e => setFromUnit(e.target.value)}
          >
            {category.units.map(u => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
          <span className="text-sm" style={{ color: 'var(--text-muted)' }}>&rarr;</span>
          <select
            className="flex-1 rounded border px-2 py-2 text-sm"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
            value={toUnit}
            onChange={e => setToUnit(e.target.value)}
          >
            {category.units.map(u => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        </div>
        {result !== null && value !== '' && (
          <div className="mb-4 rounded-lg p-4" style={{ backgroundColor: 'var(--bg-secondary)' }}>
            <div className="text-center text-lg font-bold" style={{ color: 'var(--accent)' }}>
              {value} {fromName} = {Number(result.toFixed(6))} {toName}
            </div>
            {onInsertLatex && (
              <button
                className="mt-3 mx-auto block rounded px-3 py-1 text-xs text-white"
                style={{ backgroundColor: 'var(--accent)' }}
                onClick={() => {
                  onInsertLatex(`${value}\\,\\text{${fromName}} = ${Number(result.toFixed(6))}\\,\\text{${toName}}`)
                  onClose()
                }}
              >
                Вставить на доску
              </button>
            )}
          </div>
        )}
        <button className="mt-2 w-full rounded-lg py-2 text-xs" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }} onClick={onClose}>Закрыть</button>
      </div>
    </div>
  )
}
