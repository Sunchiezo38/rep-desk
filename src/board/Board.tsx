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

// ── Eraser cursor (SVG circle) ──

const ERASER_SIZE = 20
const ERASER_CURSOR = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${ERASER_SIZE}' height='${ERASER_SIZE}'%3E%3Ccircle cx='${ERASER_SIZE / 2}' cy='${ERASER_SIZE / 2}' r='${ERASER_SIZE / 2 - 1}' fill='none' stroke='%23666' stroke-width='1.5'/%3E%3C/svg%3E") ${ERASER_SIZE / 2} ${ERASER_SIZE / 2}, crosshair`

// ── LaTeX image sub-component with fallback ──

function LatexImageNode({
  imageDataUrl,
  latex,
  x,
  y,
  imageWidth,
  imageHeight,
  draggable,
  onDragEnd,
}: {
  imageDataUrl: string
  latex: string
  x: number
  y: number
  imageWidth: number
  imageHeight: number
  draggable: boolean
  onDragEnd: (x: number, y: number) => void
}) {
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!imageDataUrl) {
      setFailed(true)
      return
    }
    console.log('LatexImageNode loading:', imageDataUrl.substring(0, 80))
    const img = new window.Image()
    img.onload = () => {
      console.log('LatexImageNode loaded OK, size:', img.width, img.height)
      setImage(img)
    }
    img.onerror = err => {
      console.error('LatexImageNode load error:', err)
      setFailed(true)
    }
    img.src = imageDataUrl
  }, [imageDataUrl])

  // Fallback: show raw LaTeX as text
  if (failed || (!image && !imageDataUrl)) {
    return (
      <KonvaText
        x={x}
        y={y}
        text={latex}
        fontSize={18}
        fontFamily="serif"
        fill="#333"
        draggable={draggable}
        onDragEnd={e => onDragEnd(e.target.x(), e.target.y())}
      />
    )
  }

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
    />
  )
}

// ── Shape rendering ──

function ShapeNode({
  shape,
  draggable,
  onDragEnd,
}: {
  shape: ShapeObject
  draggable: boolean
  onDragEnd: (dx: number, dy: number) => void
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

// ── Shape preview ──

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
  isSpaceHeld: boolean
  zoomLevel: number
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
  isSpaceHeld,
  zoomLevel,
}: BoardProps) {
  const [, forceRender] = useState(0)
  const bump = useCallback(() => forceRender(n => n + 1), [])
  const scale = zoomLevel / 100

  // ── Pointer position: logical coords (divide by Konva scale) ──
  const getPos = useCallback(
    (e: Konva.KonvaEventObject<PointerEvent>) => {
      const raw = e.target.getStage()?.getPointerPosition()
      if (!raw) return null
      return { x: raw.x / scale, y: raw.y / scale }
    },
    [scale],
  )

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

  // ── Eraser drag ref ──
  const isErasing = useRef(false)

  // ── LaTeX modal state ──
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
    isErasing.current = false
    setLatexInsertPos(null)
    // Remove any DOM textareas left over
    document
      .querySelector('[data-board-container]')
      ?.querySelectorAll('textarea')
      .forEach(ta => ta.remove())
  }, [currentPageId])

  // ── Grid lines ──
  const gridLines = useMemo(() => {
    if (!currentPage || currentPage.gridType === 'blank') return null
    if (width === 0 || height === 0) return null
    const lines: React.JSX.Element[] = []
    for (let x = 20; x < width; x += 20) {
      lines.push(
        <Line
          key={`gv${x}`}
          points={[x, 0, x, height]}
          stroke="#dbeafe"
          strokeWidth={0.5}
          listening={false}
        />,
      )
    }
    for (let y = 20; y < height; y += 20) {
      lines.push(
        <Line
          key={`gh${y}`}
          points={[0, y, width, y]}
          stroke="#dbeafe"
          strokeWidth={0.5}
          listening={false}
        />,
      )
    }
    return lines
  }, [width, height, currentPage?.gridType])

  // ── Text tool: DOM textarea approach ──
  const handleTextClick = useCallback(
    (x: number, y: number) => {
      const container = document.querySelector('[data-board-container]')
      if (!container) return

      const ta = document.createElement('textarea')
      ta.style.cssText = `
        position:absolute;
        left:${x * scale}px;
        top:${y * scale}px;
        font-size:${activeFontSize * scale}px;
        color:${activeColor};
        background:rgba(255,255,255,0.9);
        border:2px dashed #3b82f6;
        outline:none;
        resize:none;
        font-family:sans-serif;
        line-height:1.3;
        min-width:${120 * scale}px;
        min-height:${activeFontSize * 2 * scale}px;
        padding:${4 * scale}px ${6 * scale}px;
        z-index:100;
        border-radius:4px;
      `
      container.appendChild(ta)
      ta.focus()

      let submitted = false
      const submit = () => {
        if (submitted) return
        submitted = true
        const value = ta.value.trim()
        if (value) {
          boardState.addText(currentPageId, {
            id: crypto.randomUUID(),
            text: value,
            x,
            y,
            fontSize: activeFontSize,
            color: activeColor,
          })
          bump()
        }
        if (ta.parentNode) ta.remove()
      }

      ta.addEventListener('keydown', e => {
        e.stopPropagation()
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault()
          submit()
        }
        if (e.key === 'Escape') {
          submitted = true
          ta.remove()
        }
      })

      ta.addEventListener('blur', submit)
    },
    [activeFontSize, activeColor, boardState, currentPageId, bump, scale],
  )

  // ── Erase stroke at position (pixel coords for getIntersection) ──
  const eraseAtPos = useCallback(
    (e: Konva.KonvaEventObject<PointerEvent>) => {
      const raw = e.target.getStage()?.getPointerPosition()
      if (!raw) return
      const stage = e.target.getStage()
      if (!stage) return
      const hit = stage.getIntersection(raw)
      if (hit) {
        const name = hit.name()
        if (name?.startsWith('stroke-')) {
          boardState.removeStroke(currentPageId, name.slice(7))
          bump()
        }
      }
    },
    [boardState, currentPageId, bump],
  )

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
      isErasing.current = false
      if (isDrawing.current) finishPenStroke()
      else if (isDrawingShape.current) finishShape()
    }
    window.addEventListener('pointerup', handleUp)
    return () => window.removeEventListener('pointerup', handleUp)
  }, [finishPenStroke, finishShape])

  // ── Pointer handlers ──
  const handlePointerDown = useCallback(
    (e: Konva.KonvaEventObject<PointerEvent>) => {
      if (e.evt.button !== 0 || isSpaceHeld) return

      const pos = getPos(e)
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
        case 'eraser':
          isErasing.current = true
          eraseAtPos(e)
          break
        case 'text':
          if (onBg) handleTextClick(pos.x, pos.y)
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
    [
      activeTool,
      activeColor,
      activeWidth,
      bump,
      isSpaceHeld,
      getPos,
      eraseAtPos,
      handleTextClick,
    ],
  )

  const handlePointerMove = useCallback(
    (e: Konva.KonvaEventObject<PointerEvent>) => {
      if (isErasing.current) {
        eraseAtPos(e)
        return
      }

      const pos = getPos(e)
      if (!pos) return

      if (isDrawing.current) {
        penPoints.current.push(pos.x, pos.y)
        bump()
      } else if (isDrawingShape.current) {
        let endPos = { x: pos.x, y: pos.y }

        if (e.evt.shiftKey) {
          const s = shapeStart.current
          const dx = pos.x - s.x
          const dy = pos.y - s.y

          if (shapeTool.current === 'line') {
            const angle = Math.atan2(dy, dx)
            const snap = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4)
            const dist = Math.hypot(dx, dy)
            endPos = {
              x: s.x + dist * Math.cos(snap),
              y: s.y + dist * Math.sin(snap),
            }
          } else if (shapeTool.current === 'rect') {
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
    [bump, getPos, eraseAtPos],
  )

  const handlePointerUp = useCallback(() => {
    isErasing.current = false
    if (isDrawing.current) finishPenStroke()
    else if (isDrawingShape.current) finishShape()
  }, [finishPenStroke, finishShape])

  // ── LaTeX insert ──
  const handleLatexInsert = useCallback(
    async (latex: string) => {
      if (!latexInsertPos) return
      console.log('1. handleLatexInsert called, latex:', latex)
      console.log('2. latexInsertPos:', latexInsertPos)
      try {
        const result = await renderLatexToImage(latex)
        console.log('3. render result:', {
          dataUrl: result.dataUrl?.substring(0, 60),
          width: result.width,
          height: result.height,
        })
        boardState.addLatex(currentPageId, {
          id: crypto.randomUUID(),
          latex,
          x: latexInsertPos.x,
          y: latexInsertPos.y,
          imageDataUrl: result.dataUrl,
          imageWidth: result.width,
          imageHeight: result.height,
        })
        console.log(
          '4. addLatex done, objects:',
          boardState.getPage(currentPageId)?.latexObjects.length,
        )
        bump()
      } catch (err) {
        console.error('LaTeX render failed:', err)
        // Fallback: store with empty dataUrl, LatexImageNode shows raw text
        boardState.addLatex(currentPageId, {
          id: crypto.randomUUID(),
          latex,
          x: latexInsertPos.x,
          y: latexInsertPos.y,
          imageDataUrl: '',
          imageWidth: 150,
          imageHeight: 40,
        })
        bump()
      }
      setLatexInsertPos(null)
    },
    [latexInsertPos, boardState, currentPageId, bump],
  )

  // ── Render ──
  if (width === 0 || height === 0 || !currentPage) return null

  const { strokes, texts, latexObjects, shapes } = currentPage
  const canDrag = activeTool === 'select'
  const cursor = isSpaceHeld
    ? 'grab'
    : activeTool === 'select'
      ? 'default'
      : activeTool === 'text'
        ? 'text'
        : activeTool === 'eraser'
          ? ERASER_CURSOR
          : 'crosshair'

  return (
    <>
      <div
        data-board-container
        style={{
          position: 'relative',
          width: width * scale,
          height: height * scale,
        }}
      >
        <Stage
          width={width * scale}
          height={height * scale}
          scaleX={scale}
          scaleY={scale}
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
            {gridLines}
          </Layer>

          {/* Objects */}
          <Layer>
            {strokes.map(s => (
              <Line
                key={s.id}
                name={`stroke-${s.id}`}
                points={s.points}
                stroke={s.color}
                strokeWidth={s.width}
                lineCap="round"
                lineJoin="round"
                tension={0.5}
                hitStrokeWidth={20}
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
              />
            ))}

            {latexObjects.map(obj => (
              <LatexImageNode
                key={obj.id}
                imageDataUrl={obj.imageDataUrl}
                latex={obj.latex}
                x={obj.x}
                y={obj.y}
                imageWidth={obj.imageWidth}
                imageHeight={obj.imageHeight}
                draggable={canDrag}
                onDragEnd={(x, y) =>
                  boardState.updateLatexPosition(currentPageId, obj.id, x, y)
                }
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
              />
            ))}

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
      </div>

      {latexInsertPos && (
        <LatexModal
          onInsert={handleLatexInsert}
          onCancel={() => setLatexInsertPos(null)}
        />
      )}
    </>
  )
}
