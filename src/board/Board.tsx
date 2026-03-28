import { useRef, useState, useCallback, useEffect } from 'react'
import { Stage, Layer, Rect, Line } from 'react-konva'
import type Konva from 'konva'
import { BoardState } from './BoardState'
import type { Tool } from './types'

interface BoardProps {
  width: number
  height: number
  activeTool: Tool
  activeColor: string
  activeWidth: number
}

export function Board({ width, height, activeTool, activeColor, activeWidth }: BoardProps) {
  const [boardState] = useState(() => new BoardState())
  const isDrawing = useRef(false)
  const currentPoints = useRef<number[]>([])
  const strokeColor = useRef(activeColor)
  const strokeWidth = useRef(activeWidth)
  const [, forceRender] = useState(0)

  const finishStroke = useCallback(() => {
    if (!isDrawing.current) return
    isDrawing.current = false

    const pts = currentPoints.current
    // Single click (1 point) → make a visible dot by duplicating with tiny offset
    if (pts.length === 2) {
      pts.push(pts[0] + 0.1, pts[1] + 0.1)
    }
    if (pts.length >= 4) {
      boardState.addStroke({
        id: crypto.randomUUID(),
        points: pts.slice(),
        color: strokeColor.current,
        width: strokeWidth.current,
      })
    }
    currentPoints.current = []
    forceRender(n => n + 1)
  }, [boardState])

  // Finalize stroke if pointer released outside canvas
  useEffect(() => {
    const handleGlobalPointerUp = () => finishStroke()
    window.addEventListener('pointerup', handleGlobalPointerUp)
    return () => window.removeEventListener('pointerup', handleGlobalPointerUp)
  }, [finishStroke])

  const handlePointerDown = useCallback((e: Konva.KonvaEventObject<PointerEvent>) => {
    if (activeTool !== 'pen') return
    const pos = e.target.getStage()?.getPointerPosition()
    if (!pos) return
    isDrawing.current = true
    strokeColor.current = activeColor
    strokeWidth.current = activeWidth
    currentPoints.current = [pos.x, pos.y]
    forceRender(n => n + 1)
  }, [activeTool, activeColor, activeWidth])

  const handlePointerMove = useCallback((e: Konva.KonvaEventObject<PointerEvent>) => {
    if (!isDrawing.current) return
    const pos = e.target.getStage()?.getPointerPosition()
    if (!pos) return
    currentPoints.current.push(pos.x, pos.y)
    forceRender(n => n + 1)
  }, [])

  const handleStrokeClick = useCallback((id: string) => {
    if (activeTool !== 'eraser') return
    boardState.removeStroke(id)
    forceRender(n => n + 1)
  }, [activeTool, boardState])

  if (width === 0 || height === 0) return null

  const strokes = boardState.getStrokes()
  const cursor = activeTool === 'pen' ? 'crosshair' : 'pointer'

  return (
    <Stage
      width={width}
      height={height}
      style={{ cursor }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishStroke}
    >
      <Layer>
        <Rect x={0} y={0} width={width} height={height} fill="#ffffff" />
      </Layer>
      <Layer>
        {strokes.map(stroke => (
          <Line
            key={stroke.id}
            points={stroke.points}
            stroke={stroke.color}
            strokeWidth={stroke.width}
            lineCap="round"
            lineJoin="round"
            tension={0.5}
            hitStrokeWidth={20}
            onClick={() => handleStrokeClick(stroke.id)}
            onTap={() => handleStrokeClick(stroke.id)}
          />
        ))}
        {isDrawing.current && currentPoints.current.length >= 2 && (
          <Line
            points={currentPoints.current.slice()}
            stroke={strokeColor.current}
            strokeWidth={strokeWidth.current}
            lineCap="round"
            lineJoin="round"
            tension={0.5}
          />
        )}
      </Layer>
    </Stage>
  )
}
