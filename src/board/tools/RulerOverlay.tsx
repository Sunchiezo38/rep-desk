import { useState } from 'react'

export function RulerOverlay({
  scale,
  boardWidth,
  visible,
}: {
  scale: number
  boardWidth: number
  visible: boolean
}) {
  const [position, setPosition] = useState(200)

  if (!visible) return null

  const tickCount = Math.floor(boardWidth / 20)

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: position * scale,
        width: boardWidth * scale,
        height: 24 * scale,
        zIndex: 4,
        background: 'var(--bg-primary)',
        opacity: 0.92,
        borderBottom: '1px solid #3b82f6',
        cursor: 'ns-resize',
        pointerEvents: 'auto',
        fontSize: 9 * scale,
        overflow: 'hidden',
      }}
      onPointerDown={e => {
        e.stopPropagation()
        const startY = e.clientY
        const startPos = position
        const move = (ev: PointerEvent) => setPosition(startPos + (ev.clientY - startY) / scale)
        const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
        window.addEventListener('pointermove', move)
        window.addEventListener('pointerup', up)
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-end', height: '100%' }}>
        {Array.from({ length: tickCount + 1 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: i * 20 * scale, bottom: 0 }}>
            <div style={{
              width: 1,
              height: i % 5 === 0 ? 12 * scale : 6 * scale,
              background: '#3b82f6',
            }} />
            {i % 5 === 0 && (
              <span style={{ position: 'absolute', left: 2, bottom: 12 * scale, color: '#3b82f6', whiteSpace: 'nowrap' }}>
                {i * 20}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
