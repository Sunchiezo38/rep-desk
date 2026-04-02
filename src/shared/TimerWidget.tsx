import { useState, useRef, useCallback, useEffect } from 'react'

const PRESETS = [1, 2, 3, 5, 10, 15]

function playBeep() {
  try {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = 880
    gain.gain.value = 0.15
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    setTimeout(() => { osc.frequency.value = 660 }, 200)
    setTimeout(() => { osc.frequency.value = 880 }, 400)
    setTimeout(() => { osc.stop(); ctx.close() }, 600)
  } catch { /* audio not available */ }
}

export function TimerWidget({ onClose }: { onClose: () => void }) {
  const [totalSeconds, setTotalSeconds] = useState(5 * 60)
  const [remaining, setRemaining] = useState(5 * 60)
  const [running, setRunning] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const [pos, setPos] = useState({ x: window.innerWidth - 340, y: 100 })
  const dragging = useRef(false)
  const offsetRef = useRef({ x: 0, y: 0 })
  const beeped = useRef(false)

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }
    intervalRef.current = setInterval(() => {
      setRemaining(r => {
        if (r <= 1) {
          setRunning(false)
          if (!beeped.current) { playBeep(); beeped.current = true }
          return 0
        }
        return r - 1
      })
    }, 1000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [running])

  const handlePreset = (min: number) => {
    setTotalSeconds(min * 60)
    setRemaining(min * 60)
    setRunning(false)
    beeped.current = false
  }

  const handleReset = () => {
    setRemaining(totalSeconds)
    setRunning(false)
    beeped.current = false
  }

  const togglePlay = () => {
    if (remaining <= 0) {
      handleReset()
      return
    }
    beeped.current = false
    setRunning(r => !r)
  }

  const min = Math.floor(remaining / 60)
  const sec = remaining % 60
  const isLow = remaining <= 30 && remaining > 0
  const isDone = remaining === 0
  const progress = totalSeconds > 0 ? remaining / totalSeconds : 0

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
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div className="fixed z-[200] select-none" style={{ left: pos.x, top: pos.y }}>
      <div
        className="w-[280px] rounded-xl shadow-2xl overflow-hidden"
        style={{ backgroundColor: '#1e1e2e', color: '#e0e0e0', border: '1px solid #333' }}
      >
        {/* Drag handle */}
        <div
          className="flex items-center justify-between px-3 py-2 cursor-move"
          style={{ backgroundColor: '#16162a' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
          <span className="text-xs font-medium" style={{ color: '#94a3b8' }}>Таймер</span>
          <button className="text-xs px-1 hover:text-white" style={{ color: '#64748b' }} onClick={onClose}>&times;</button>
        </div>

        {/* Progress bar */}
        <div className="h-1 w-full" style={{ backgroundColor: '#252540' }}>
          <div
            className="h-full transition-all duration-1000"
            style={{ width: `${progress * 100}%`, backgroundColor: isLow ? '#ef4444' : isDone ? '#64748b' : '#3b82f6' }}
          />
        </div>

        {/* Time display */}
        <div className="flex items-center justify-center py-6">
          <span
            className={`font-mono text-5xl font-bold tabular-nums ${isLow ? 'animate-pulse' : ''}`}
            style={{ color: isLow ? '#ef4444' : isDone ? '#64748b' : '#f1f5f9' }}
          >
            {String(min).padStart(2, '0')}:{String(sec).padStart(2, '0')}
          </span>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3 pb-3">
          <button
            className="flex h-10 w-10 items-center justify-center rounded-full text-lg transition-colors"
            style={{ backgroundColor: running ? '#f59e0b' : '#22c55e', color: '#fff' }}
            onClick={togglePlay}
            title={running ? 'Пауза' : 'Старт'}
          >
            {running ? '⏸' : '▶'}
          </button>
          <button
            className="flex h-10 w-10 items-center justify-center rounded-full text-sm transition-colors"
            style={{ backgroundColor: '#374151', color: '#d1d5db' }}
            onClick={handleReset}
            title="Сброс"
          >
            ↺
          </button>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap justify-center gap-1.5 px-3 pb-3">
          {PRESETS.map(m => (
            <button
              key={m}
              className="rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
              style={{
                backgroundColor: totalSeconds === m * 60 ? '#3b82f6' : '#252540',
                color: totalSeconds === m * 60 ? '#fff' : '#94a3b8',
              }}
              onClick={() => handlePreset(m)}
            >
              {m} мин
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
