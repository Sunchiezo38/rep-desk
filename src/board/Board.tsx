import { useRef, useState, useCallback, useEffect, useMemo } from 'react'
import { Stage, Layer, Rect, Line, Image as KonvaImage } from 'react-konva'
import type Konva from 'konva'
import type { BoardState } from './BoardState'
import type { Tool } from './types'

interface BoardProps {
  width: number
  height: number
  activeTool: Tool
  activeColor: string
  activeWidth: number
  boardState: BoardState
  currentPageId: string
}

export function Board({
  width,
  height,
  activeTool,
  activeColor,
  activeWidth,
  boardState,
  currentPageId,
}: BoardProps) {
  const isDrawing = useRef(false)
  const currentPoints = useRef<number[]>([])
  const strokeColor = useRef(activeColor)
  const strokeWidth = useRef(activeWidth)
  const [, forceRender] = useState(0)

  const currentPage = boardState.getPage(currentPageId)

  // Cancel in-progress stroke on page switch
  useEffect(() => {
    isDrawing.current = false
    currentPoints.current = []
  }, [currentPageId])

  // Grid rendered as a single cached canvas image (not individual Konva.Lines)
  const gridImage = useMemo(() => {
    if (!currentPage || currentPage.gridType === 'blank') return null
    if (width === 0 || height === 0) return null

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')!
    const step = 20

    ctx.strokeStyle = '#d6d6d6'
    ctx.lineWidth = 0.5
    ctx.beginPath()
    for (let x = step; x < width; x += step) {
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
    }
    for (let y = step; y < height; y += step) {
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
    }
    ctx.stroke()
    return canvas
  }, [width, height, currentPage?.gridType])

  const finishStroke = useCallback(() => {
    if (!isDrawing.current) return
    isDrawing.current = false

    const pts = currentPoints.current
    if (pts.length === 2) {
      pts.push(pts[0] + 0.1, pts[1] + 0.1)
    }
    if (pts.length >= 4) {
      boardState.addStroke(currentPageId, {
        id: crypto.randomUUID(),
        points: pts.slice(),
        color: strokeColor.current,
        width: strokeWidth.current,
      })
    }
    currentPoints.current = []
    forceRender(n => n + 1)
  }, [boardState, currentPageId])

  useEffect(() => {
    const handleGlobalPointerUp = () => finishStroke()
    window.addEventListener('pointerup', handleGlobalPointerUp)
    return () => window.removeEventListener('pointerup', handleGlobalPointerUp)
  }, [finishStroke])

  const handlePointerDown = useCallback(
    (e: Konva.KonvaEventObject<PointerEvent>) => {
      if (activeTool !== 'pen') return
      const pos = e.target.getStage()?.getPointerPosition()
      if (!pos) return
      isDrawing.current = true
      strokeColor.current = activeColor
      strokeWidth.current = activeWidth
      currentPoints.current = [pos.x, pos.y]
      forceRender(n => n + 1)
    },
    [activeTool, activeColor, activeWidth],
  )

  const handlePointerMove = useCallback(
    (e: Konva.KonvaEventObject<PointerEvent>) => {
      if (!isDrawing.current) return
      const pos = e.target.getStage()?.getPointerPosition()
      if (!pos) return
      currentPoints.current.push(pos.x, pos.y)
      forceRender(n => n + 1)
    },
    [],
  )

  const handleStrokeClick = useCallback(
    (id: string) => {
      if (activeTool !== 'eraser') return
      boardState.removeStroke(currentPageId, id)
      forceRender(n => n + 1)
    },
    [activeTool, boardState, currentPageId],
  )

  if (width === 0 || height === 0 || !currentPage) return null

  const strokes = currentPage.strokes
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
        {gridImage && (
          <KonvaImage image={gridImage} x={0} y={0} listening={false} />
        )}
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
