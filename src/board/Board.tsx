import { useRef, useState, useCallback, useEffect, useMemo } from 'react'
import {
  Stage,
  Layer,
  Rect,
  Line,
  Circle,
  Text as KonvaText,
  Image as KonvaImage,
} from 'react-konva'
import type Konva from 'konva'
import type { BoardState } from './BoardState'
import type {
  Tool,
  ShapeObject,
  LineParams,
  CircleParams,
  RectParams,
} from './types'
import { LatexModal } from './LatexModal'
import { renderLatexToImage } from './latexUtils'

// ── LaTeX image sub-component ──

function LatexImageNode({
  imageDataUrl,
  x,
  y,
  imageWidth,
  imageHeight,
  draggable,
  onDragEnd,
  onClick,
}: {
  imageDataUrl: string
  x: number
  y: number
  imageWidth: number
  imageHeight: number
  draggable: boolean
  onDragEnd: (x: number, y: number) => void
  onClick: () => void
}) {
  const [image, setImage] = useState<HTMLImageElement | null>(null)

  useEffect(() => {
    if (!imageDataUrl) return
    const img = new window.Image()
    img.onload = () => setImage(img)
    img.src = imageDataUrl
  }, [imageDataUrl])

  if (!image) return null

  return (
    <KonvaImage
      image={image}
      x={x}
      y={y}
      width={imageWidth}
      height={imageHeight}
      draggable={draggable}
      onDragEnd={e => onDragEnd(e.target.x(), e.target.y())}
      onClick={onClick}
      onTap={onClick}
    />
  )
}

// ── Shape rendering ──

function ShapeNode({
  shape,
  draggable,
  onDragEnd,
  onErase,
}: {
  shape: ShapeObject
  draggable: boolean
  onDragEnd: (dx: number, dy: number) => void
  onErase: () => void
}) {
  const handleDragEnd = (e: Konva.KonvaEventObject<MouseEvent>) => {
    let dx: number
    let dy: number
    switch (shape.shapeType) {
      case 'line':
        dx = e.target.x()
        dy = e.target.y()
        e.target.position({ x: 0, y: 0 })
        break
      case 'circle': {
        const p = shape.params as CircleParams
        dx = e.target.x() - p.cx
        dy = e.target.y() - p.cy
        break
      }
      case 'rect': {
        const p = shape.params as RectParams
        dx = e.target.x() - p.x
        dy = e.target.y() - p.y
        break
      }
      default:
        return
    }
    onDragEnd(dx, dy)
  }

  const common = {
    stroke: shape.color,
    strokeWidth: shape.width,
    hitStrokeWidth: 20,
    draggable,
    onDragEnd: handleDragEnd,
    onClick: onErase,
    onTap: onErase,
  }

  switch (shape.shapeType) {
    case 'line': {
      const p = shape.params as LineParams
      return (
        <Line
          points={[p.x1, p.y1, p.x2, p.y2]}
          lineCap="round"
          {...common}
        />
      )
    }
    case 'circle': {
      const p = shape.params as CircleParams
      return <Circle x={p.cx} y={p.cy} radius={p.radius} {...common} />
    }
    case 'rect': {
      const p = shape.params as RectParams
      return <Rect x={p.x} y={p.y} width={p.w} height={p.h} {...common} />
    }
  }
}

// ── Shape preview with shift-constrain ──

function ShapePreview({
  tool,
  start,
  end,
  color,
  strokeWidth,
}: {
  tool: Tool
  start: { x: number; y: number }
  end: { x: number; y: number }
  color: string
  strokeWidth: number
}) {
  const common = {
    stroke: color,
    strokeWidth,
    dash: [6, 4],
    opacity: 0.7,
    listening: false,
  }

  switch (tool) {
    case 'line':
      return (
        <Line
          points={[start.x, start.y, end.x, end.y]}
          lineCap="round"
          {...common}
        />
      )
    case 'circle': {
      const radius = Math.hypot(end.x - start.x, end.y - start.y)
      return <Circle x={start.x} y={start.y} radius={radius} {...common} />
    }
    case 'rect':
      return (
        <Rect
          x={Math.min(start.x, end.x)}
          y={Math.min(start.y, end.y)}
          width={Math.abs(end.x - start.x)}
          height={Math.abs(end.y - start.y)}
          {...common}
        />
      )
    default:
      return null
  }
}

// ── Main Board component ──

interface BoardProps {
  width: number
  height: number
  activeTool: Tool
  activeColor: string
  activeWidth: number
  activeFontSize: number
  boardState: BoardState
  currentPageId: string
  scrollContainerRef: React.RefObject<HTMLDivElement | null>
}

export function Board({
  width,
  height,
  activeTool,
  activeColor,
  activeWidth,
  activeFontSize,
  boardState,
  currentPageId,
  scrollContainerRef,
}: BoardProps) {
  const [, forceRender] = useState(0)
  const bump = useCallback(() => forceRender(n => n + 1), [])

  // ── Pen refs ──
  const isDrawing = useRef(false)
  const penPoints = useRef<number[]>([])
  const penColor = useRef(activeColor)
  const penWidth = useRef(activeWidth)

  // ── Shape refs ──
  const isDrawingShape = useRef(false)
  const shapeStart = useRef({ x: 0, y: 0 })
  const shapeEnd = useRef({ x: 0, y: 0 })
  const shapeTool = useRef<Tool>('line')
  const shapeColor = useRef(activeColor)
  const shapeWidthRef = useRef(activeWidth)

  // ── Pan refs ──
  const isPanning = useRef(false)
  const panStart = useRef({ x: 0, y: 0, scrollTop: 0 })
  const isSpaceDown = useRef(false)

  // ── UI state ──
  const [textInput, setTextInput] = useState<{ x: number; y: number } | null>(
    null,
  )
  const [latexInsertPos, setLatexInsertPos] = useState<{
    x: number
    y: number
  } | null>(null)

  const currentPage = boardState.getPage(currentPageId)

  // Cancel everything on page switch
  useEffect(() => {
    isDrawing.current = false
    penPoints.current = []
    isDrawingShape.current = false
    isPanning.current = false
    setTextInput(null)
    setLatexInsertPos(null)
  }, [currentPageId])

  // ── Space key for pan ──
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (
        e.code === 'Space' &&
        !(
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement
        )
      ) {
        e.preventDefault()
        if (!isSpaceDown.current) {
          isSpaceDown.current = true
          bump()
        }
      }
    }
    const up = (e: KeyboardEvent) => {
      if (e.code === 'Space' && isSpaceDown.current) {
        isSpaceDown.current = false
        isPanning.current = false
        bump()
      }
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [bump])

  // ── Grid ──
  const gridTile = useMemo(() => {
    if (!currentPage || currentPage.gridType === 'blank') return null
    const size = 20
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')!
    ctx.strokeStyle = '#d6d6d6'
    ctx.lineWidth = 0.5
    ctx.beginPath()
    ctx.moveTo(size, 0)
    ctx.lineTo(size, size)
    ctx.moveTo(0, size)
    ctx.lineTo(size, size)
    ctx.stroke()
    return canvas
  }, [currentPage?.gridType])

  // ── Finish pen stroke ──
  const finishPenStroke = useCallback(() => {
    if (!isDrawing.current) return
    isDrawing.current = false
    const pts = penPoints.current
    if (pts.length === 2) pts.push(pts[0] + 0.1, pts[1] + 0.1)
    if (pts.length >= 4) {
      boardState.addStroke(currentPageId, {
        id: crypto.randomUUID(),
        points: pts.slice(),
        color: penColor.current,
        width: penWidth.current,
      })
    }
    penPoints.current = []
    bump()
  }, [boardState, currentPageId, bump])

  // ── Finish shape ──
  const finishShape = useCallback(() => {
    if (!isDrawingShape.current) return
    isDrawingShape.current = false
    const s = shapeStart.current
    const e = shapeEnd.current

    let params: LineParams | CircleParams | RectParams
    const tool = shapeTool.current

    switch (tool) {
      case 'line':
        params = { x1: s.x, y1: s.y, x2: e.x, y2: e.y }
        break
      case 'circle': {
        const radius = Math.hypot(e.x - s.x, e.y - s.y)
        if (radius < 3) {
          bump()
          return
        }
        params = { cx: s.x, cy: s.y, radius }
        break
      }
      case 'rect': {
        const w = Math.abs(e.x - s.x)
        const h = Math.abs(e.y - s.y)
        if (w < 3 && h < 3) {
          bump()
          return
        }
        params = { x: Math.min(s.x, e.x), y: Math.min(s.y, e.y), w, h }
        break
      }
      default:
        bump()
        return
    }

    boardState.addShape(currentPageId, {
      id: crypto.randomUUID(),
      shapeType: tool as 'line' | 'circle' | 'rect',
      params,
      color: shapeColor.current,
      width: shapeWidthRef.current,
    })
    bump()
  }, [boardState, currentPageId, bump])

  // ── Global pointer up ──
  useEffect(() => {
    const handleUp = () => {
      if (isPanning.current && !isSpaceDown.current) isPanning.current = false
      if (isDrawing.current) finishPenStroke()
      else if (isDrawingShape.current) finishShape()
    }
    window.addEventListener('pointerup', handleUp)
    return () => window.removeEventListener('pointerup', handleUp)
  }, [finishPenStroke, finishShape])

  // ── Pointer handlers ──
  const handlePointerDown = useCallback(
    (e: Konva.KonvaEventObject<PointerEvent>) => {
      // Middle mouse or Space → pan
      if (e.evt.button === 1 || isSpaceDown.current) {
        isPanning.current = true
        panStart.current = {
          x: e.evt.clientX,
          y: e.evt.clientY,
          scrollTop: scrollContainerRef.current?.scrollTop ?? 0,
        }
        e.evt.preventDefault()
        return
      }

      // Only left click for tools
      if (e.evt.button !== 0) return

      const pos = e.target.getStage()?.getPointerPosition()
      if (!pos) return

      const onBg =
        e.target.name() === 'background' || e.target === e.target.getStage()

      switch (activeTool) {
        case 'select':
          break
        case 'pen':
          isDrawing.current = true
          penColor.current = activeColor
          penWidth.current = activeWidth
          penPoints.current = [pos.x, pos.y]
          bump()
          break
        case 'text':
          if (onBg) setTextInput({ x: pos.x, y: pos.y })
          break
        case 'latex':
          if (onBg) setLatexInsertPos({ x: pos.x, y: pos.y })
          break
        case 'line':
        case 'circle':
        case 'rect':
          isDrawingShape.current = true
          shapeTool.current = activeTool
          shapeColor.current = activeColor
          shapeWidthRef.current = activeWidth
          shapeStart.current = { x: pos.x, y: pos.y }
          shapeEnd.current = { x: pos.x, y: pos.y }
          bump()
          break
      }
    },
    [activeTool, activeColor, activeWidth, bump, scrollContainerRef],
  )

  const handlePointerMove = useCallback(
    (e: Konva.KonvaEventObject<PointerEvent>) => {
      // Pan
      if (isPanning.current) {
        const container = scrollContainerRef.current
        if (container) {
          const dy = e.evt.clientY - panStart.current.y
          container.scrollTop = panStart.current.scrollTop - dy
        }
        return
      }

      const pos = e.target.getStage()?.getPointerPosition()
      if (!pos) return

      if (isDrawing.current) {
        penPoints.current.push(pos.x, pos.y)
        bump()
      } else if (isDrawingShape.current) {
        let endPos = { x: pos.x, y: pos.y }

        // Shift constrain
        if (e.evt.shiftKey) {
          const s = shapeStart.current
          const dx = pos.x - s.x
          const dy = pos.y - s.y

          if (shapeTool.current === 'line') {
            // Snap to nearest 45°
            const angle = Math.atan2(dy, dx)
            const snap = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4)
            const dist = Math.hypot(dx, dy)
            endPos = {
              x: s.x + dist * Math.cos(snap),
              y: s.y + dist * Math.sin(snap),
            }
          } else if (shapeTool.current === 'rect') {
            // Square
            const side = Math.max(Math.abs(dx), Math.abs(dy))
            endPos = {
              x: s.x + side * Math.sign(dx || 1),
              y: s.y + side * Math.sign(dy || 1),
            }
          }
        }

        shapeEnd.current = endPos
        bump()
      }
    },
    [bump, scrollContainerRef],
  )

  const handlePointerUp = useCallback(() => {
    if (isPanning.current && !isSpaceDown.current) {
      isPanning.current = false
      return
    }
    if (isDrawing.current) finishPenStroke()
    else if (isDrawingShape.current) finishShape()
  }, [finishPenStroke, finishShape])

  // ── Erase any object ──
  const handleErase = useCallback(
    (type: 'stroke' | 'text' | 'latex' | 'shape', id: string) => {
      if (activeTool !== 'eraser') return
      const pid = currentPageId
      switch (type) {
        case 'stroke':
          boardState.removeStroke(pid, id)
          break
        case 'text':
          boardState.removeText(pid, id)
          break
        case 'latex':
          boardState.removeLatex(pid, id)
          break
        case 'shape':
          boardState.removeShape(pid, id)
          break
      }
      bump()
    },
    [activeTool, boardState, currentPageId, bump],
  )

  // ── Text submit ──
  const handleTextSubmit = useCallback(
    (value: string) => {
      if (!textInput || !value.trim()) {
        setTextInput(null)
        return
      }
      boardState.addText(currentPageId, {
        id: crypto.randomUUID(),
        text: value.trim(),
        x: textInput.x,
        y: textInput.y,
        fontSize: activeFontSize,
        color: activeColor,
      })
      setTextInput(null)
      bump()
    },
    [textInput, boardState, currentPageId, activeFontSize, activeColor, bump],
  )

  // ── LaTeX insert ──
  const handleLatexInsert = useCallback(
    async (latex: string) => {
      if (!latexInsertPos) return
      try {
        const { dataUrl, width: w, height: h } =
          await renderLatexToImage(latex)
        boardState.addLatex(currentPageId, {
          id: crypto.randomUUID(),
          latex,
          x: latexInsertPos.x,
          y: latexInsertPos.y,
          imageDataUrl: dataUrl,
          imageWidth: w,
          imageHeight: h,
        })
        bump()
      } catch (err) {
        console.error('LaTeX render failed:', err)
      }
      setLatexInsertPos(null)
    },
    [latexInsertPos, boardState, currentPageId, bump],
  )

  // ── Render ──
  if (width === 0 || height === 0 || !currentPage) return null

  const { strokes, texts, latexObjects, shapes } = currentPage
  const canDrag = activeTool === 'select'
  const cursor = isSpaceDown.current
    ? 'grab'
    : activeTool === 'select'
      ? 'default'
      : activeTool === 'text'
        ? 'text'
        : activeTool === 'eraser'
          ? 'pointer'
          : 'crosshair'

  return (
    <div
      style={{ position: 'relative', width, height }}
      onMouseDown={e => {
        if (e.button === 1) e.preventDefault()
      }}
    >
      <Stage
        width={width}
        height={height}
        style={{ cursor }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {/* Background */}
        <Layer>
          <Rect
            name="background"
            x={0}
            y={0}
            width={width}
            height={height}
            fill="#ffffff"
          />
          {gridTile && (
            <Rect
              x={0}
              y={0}
              width={width}
              height={height}
              fillPatternImage={gridTile as unknown as HTMLImageElement}
              fillPatternRepeat="repeat"
              listening={false}
            />
          )}
        </Layer>

        {/* Objects */}
        <Layer>
          {strokes.map(s => (
            <Line
              key={s.id}
              points={s.points}
              stroke={s.color}
              strokeWidth={s.width}
              lineCap="round"
              lineJoin="round"
              tension={0.5}
              hitStrokeWidth={20}
              onClick={() => handleErase('stroke', s.id)}
              onTap={() => handleErase('stroke', s.id)}
            />
          ))}

          {texts.map(t => (
            <KonvaText
              key={t.id}
              x={t.x}
              y={t.y}
              text={t.text}
              fontSize={t.fontSize}
              fill={t.color}
              fontFamily="sans-serif"
              draggable={canDrag}
              onDragEnd={e =>
                boardState.updateTextPosition(
                  currentPageId,
                  t.id,
                  e.target.x(),
                  e.target.y(),
                )
              }
              onClick={() => handleErase('text', t.id)}
              onTap={() => handleErase('text', t.id)}
            />
          ))}

          {latexObjects.map(obj => (
            <LatexImageNode
              key={obj.id}
              imageDataUrl={obj.imageDataUrl}
              x={obj.x}
              y={obj.y}
              imageWidth={obj.imageWidth}
              imageHeight={obj.imageHeight}
              draggable={canDrag}
              onDragEnd={(x, y) =>
                boardState.updateLatexPosition(currentPageId, obj.id, x, y)
              }
              onClick={() => handleErase('latex', obj.id)}
            />
          ))}

          {shapes.map(s => (
            <ShapeNode
              key={s.id}
              shape={s}
              draggable={canDrag}
              onDragEnd={(dx, dy) => {
                boardState.updateShapePosition(currentPageId, s.id, dx, dy)
                bump()
              }}
              onErase={() => handleErase('shape', s.id)}
            />
          ))}

          {/* Pen stroke preview */}
          {isDrawing.current && penPoints.current.length >= 2 && (
            <Line
              points={penPoints.current.slice()}
              stroke={penColor.current}
              strokeWidth={penWidth.current}
              lineCap="round"
              lineJoin="round"
              tension={0.5}
              listening={false}
            />
          )}

          {/* Shape preview */}
          {isDrawingShape.current && (
            <ShapePreview
              tool={shapeTool.current}
              start={shapeStart.current}
              end={shapeEnd.current}
              color={shapeColor.current}
              strokeWidth={shapeWidthRef.current}
            />
          )}
        </Layer>
      </Stage>

      {/* Text input overlay */}
      {textInput && (
        <textarea
          style={{
            position: 'absolute',
            left: textInput.x,
            top: textInput.y,
            fontSize: activeFontSize,
            color: activeColor,
            background: 'transparent',
            border: '1px dashed #aaa',
            outline: 'none',
            resize: 'none',
            fontFamily: 'sans-serif',
            lineHeight: 1.3,
            minWidth: 100,
            minHeight: activeFontSize * 1.5,
            padding: '2px 4px',
            zIndex: 10,
          }}
          autoFocus
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleTextSubmit(e.currentTarget.value)
            } else if (e.key === 'Escape') {
              setTextInput(null)
            }
          }}
          onBlur={e => handleTextSubmit(e.currentTarget.value)}
        />
      )}

      {/* LaTeX modal */}
      {latexInsertPos && (
        <LatexModal
          onInsert={handleLatexInsert}
          onCancel={() => setLatexInsertPos(null)}
        />
      )}
    </div>
  )
}
