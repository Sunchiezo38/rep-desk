import { useState, useEffect } from 'react'
import { UNIT_CATEGORIES, convert } from './UnitConverter'

export function UnitConverterModal({ onClose }: { onClose: () => void }) {
  const [categoryId, setCategoryId] = useState(UNIT_CATEGORIES[0].id)
  const [fromUnitId, setFromUnitId] = useState(UNIT_CATEGORIES[0].units[0].id)
  const [toUnitId, setToUnitId] = useState(UNIT_CATEGORIES[0].units[2]?.id ?? UNIT_CATEGORIES[0].units[1].id)
  const [inputValue, setInputValue] = useState('1')
  const [result, setResult] = useState<string | null>(null)
  const [formula, setFormula] = useState<string | null>(null)

  const category = UNIT_CATEGORIES.find(c => c.id === categoryId)!
  const fromUnit = category.units.find(u => u.id === fromUnitId)
  const toUnit = category.units.find(u => u.id === toUnitId)

  // Reset units when category changes
  useEffect(() => {
    const cat = UNIT_CATEGORIES.find(c => c.id === categoryId)!
    setFromUnitId(cat.units[0].id)
    setToUnitId(cat.units[2]?.id ?? cat.units[1]?.id ?? cat.units[0].id)
    setResult(null)
    setFormula(null)
  }, [categoryId])

  // Auto-convert on any change
  useEffect(() => {
    const num = parseFloat(inputValue)
    if (isNaN(num) || !fromUnit || !toUnit) {
      setResult(null)
      setFormula(null)
      return
    }
    try {
      const converted = convert(num, fromUnitId, toUnitId, categoryId)
      const formatted = Number.isInteger(converted)
        ? String(converted)
        : converted.toPrecision(10).replace(/0+$/, '').replace(/\.$/, '')
      setResult(formatted)
      setFormula(`${inputValue} ${fromUnit.name} = ${formatted} ${toUnit.name}`)
    } catch {
      setResult(null)
      setFormula(null)
    }
  }, [inputValue, fromUnitId, toUnitId, categoryId, fromUnit, toUnit])

  const handleSwap = () => {
    setFromUnitId(toUnitId)
    setToUnitId(fromUnitId)
  }

  const selectClass =
    'w-full rounded border px-3 py-2 text-sm focus:border-blue-400 focus:outline-none'
  const inputClass =
    'w-full rounded border px-3 py-2 font-mono text-sm focus:border-blue-400 focus:outline-none'
  const inputStyle = { borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        className="w-full max-w-sm rounded-lg bg-[var(--bg-secondary,#fff)] p-6 shadow-xl"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary,#1f2937)]">
          Конвертер единиц
        </h2>

        {/* Category selector */}
        <label className="mb-1 block text-xs font-medium text-[var(--text-secondary,#6b7280)]">
          Категория
        </label>
        <select
          className={selectClass + ' mb-3'}
          style={inputStyle}
          value={categoryId}
          onChange={e => setCategoryId(e.target.value)}
        >
          {UNIT_CATEGORIES.map(cat => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        {/* Value input */}
        <label className="mb-1 block text-xs font-medium text-[var(--text-secondary,#6b7280)]">
          Значение
        </label>
        <input
          className={inputClass + ' mb-3'}
          style={inputStyle}
          type="number"
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          placeholder="Введите число"
          autoFocus
          onKeyDown={e => {
            e.stopPropagation()
            if (e.key === 'Escape') onClose()
          }}
        />

        {/* From / Swap / To row */}
        <div className="mb-3 flex items-end gap-2">
          <div className="flex-1">
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary,#6b7280)]">
              Из
            </label>
            <select
              className={selectClass}
              style={inputStyle}
              value={fromUnitId}
              onChange={e => setFromUnitId(e.target.value)}
            >
              {category.units.map(u => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <button
            className="mb-[1px] flex h-[38px] w-10 shrink-0 items-center justify-center rounded border hover:bg-[var(--bg-hover)]"
            style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
            onClick={handleSwap}
            title="Поменять местами"
          >
            ↔
          </button>

          <div className="flex-1">
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary,#6b7280)]">
              В
            </label>
            <select
              className={selectClass}
              style={inputStyle}
              value={toUnitId}
              onChange={e => setToUnitId(e.target.value)}
            >
              {category.units.map(u => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Result */}
        {formula && result !== null && (
          <div className="mb-3 rounded border p-4" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-tertiary)' }}>
            <p className="text-center font-mono text-sm font-bold text-blue-600">
              {formula}
            </p>
          </div>
        )}

        {/* Close */}
        <button
          className="w-full rounded py-2 text-sm text-[var(--text-secondary,#6b7280)] hover:bg-[var(--bg-hover,#f3f4f6)]"
          onClick={onClose}
        >
          Закрыть
        </button>
      </div>
    </div>
  )
}
