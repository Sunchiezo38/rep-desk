import { useState, useRef, useCallback, useEffect } from 'react'
import { evaluate } from 'mathjs'

const BUTTONS = [
  ['C', 'sqrt', '(', ')'],
  ['7', '8', '9', '/'],
  ['4', '5', '6', '*'],
  ['1', '2', '3', '-'],
  ['0', '.', '=', '+'],
]

export function CalculatorWidget({
  onInsertToBoard,
  onClose,
}: {
  onInsertToBoard?: (text: string) => void
  onClose: () => void
}) {
  const [display, setDisplay] = useState('0')
  const [history, setHistory] = useState('')
  const dragRef = useRef<HTMLDivElement>(null)
  const offsetRef = useRef({ x: 0, y: 0 })
  const [pos, setPos] = useState({ x: window.innerWidth - 300, y: 100 })
  const dragging = useRef(false)

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    dragging.current = true
    offsetRef.current = { x: e.clientX - pos.x, y: e.clientY - pos.y }
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }, [pos])

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging.current) return
    setPos({ x: e.clientX - offsetRef.current.x, y: e.clientY - offsetRef.current.y })
  }, [])

  const handlePointerUp = useCallback(() => { dragging.current = false }, [])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const handleButton = (btn: string) => {
    if (btn === 'C') {
      setDisplay('0')
      setHistory('')
      return
    }
    if (btn === '=') {
      try {
        const expr = display.replace(/sqrt\(/g, 'sqrt(')
        const result = evaluate(expr)
        setHistory(`${display} =`)
        setDisplay(String(result))
      } catch {
        setDisplay('Ошибка')
      }
      return
    }
    if (btn === 'sqrt') {
      setDisplay(d => d === '0' ? 'sqrt(' : d + 'sqrt(')
      return
    }
    setDisplay(d => {
      if (d === '0' || d === 'Ошибка') {
        return /[0-9(]/.test(btn) ? btn : '0' + btn
      }
      return d + btn
    })
  }

  return (
    <div
      ref={dragRef}
      className="fixed z-[200] select-none"
      style={{ left: pos.x, top: pos.y }}
    >
      <div
        className="w-[260px] rounded-xl shadow-2xl overflow-hidden"
        style={{ backgroundColor: '#1e1e2e', color: '#e0e0e0', border: '1px solid #333' }}
      >
        {/* Title bar (draggable) */}
        <div
          className="flex items-center justify-between px-3 py-2 cursor-move"
          style={{ backgroundColor: '#16162a' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
          <span className="text-xs font-medium" style={{ color: '#94a3b8' }}>Калькулятор</span>
          <button className="text-xs px-1 hover:text-white" style={{ color: '#64748b' }} onClick={onClose}>&times;</button>
        </div>

        {/* Display */}
        <div className="px-3 pt-2 pb-1">
          {history && <div className="text-[10px] text-right" style={{ color: '#64748b' }}>{history}</div>}
          <div className="text-right text-xl font-mono truncate" style={{ color: '#f1f5f9' }}>{display}</div>
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-4 gap-1 p-2">
          {BUTTONS.flat().map(btn => (
            <button
              key={btn}
              className="flex h-10 items-center justify-center rounded-lg text-sm font-medium transition-colors"
              style={{
                backgroundColor: btn === '=' ? '#3b82f6' : btn === 'C' ? '#ef4444' : /[0-9.]/.test(btn) ? '#2d2d44' : '#252540',
                color: btn === '=' || btn === 'C' ? '#fff' : '#d1d5db',
              }}
              onMouseEnter={e => { (e.target as HTMLElement).style.opacity = '0.8' }}
              onMouseLeave={e => { (e.target as HTMLElement).style.opacity = '1' }}
              onClick={() => handleButton(btn)}
            >
              {btn === 'sqrt' ? '√' : btn}
            </button>
          ))}
        </div>

        {/* Insert to board button */}
        {onInsertToBoard && display !== '0' && display !== 'Ошибка' && (
          <div className="px-2 pb-2">
            <button
              className="w-full rounded-lg py-2 text-xs font-medium transition-colors"
              style={{ backgroundColor: '#22c55e', color: '#fff' }}
              onMouseEnter={e => { (e.target as HTMLElement).style.opacity = '0.8' }}
              onMouseLeave={e => { (e.target as HTMLElement).style.opacity = '1' }}
              onClick={() => onInsertToBoard(display)}
            >
              На доску
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
