import React, { useRef, useState, useCallback, useEffect, useMemo } from 'react'
import { Stage, Layer, Rect, Line, Arrow, Circle, Text as KonvaText, Shape, Group, Image as KonvaImage } from 'react-konva'
import type Konva from 'konva'
import katex from 'katex'
import type { BoardState } from './BoardState'
import type { ReplayRecorder } from './replay/ReplayRecorder'
import type {
  Tool,
  ShapeObject,
  LineParams,
  CircleParams,
  RectParams,
} from './types'
import { LatexModal } from './LatexModal'
import { GraphModal, evaluateExpression } from './GraphModal'
import { QuickActionsBar } from '../shared/QuickActionsBar'

// ── Douglas-Peucker point simplification ──

function simplifyPoints(points: number[], tolerance = 1.5): number[] {
  const len = points.length / 2
  if (len <= 3) return points

  function perpendicularDistance(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
    const dx = bx - ax
    const dy = by - ay
    const lengthSq = dx * dx + dy * dy
    if (lengthSq === 0) return Math.hypot(px - ax, py - ay)
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSq))
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
  }

  function simplify(start: number, end: number, result: boolean[]): void {
    let maxDist = 0
    let maxIdx = start
    const ax = points[start * 2], ay = points[start * 2 + 1]
    const bx = points[end * 2], by = points[end * 2 + 1]
    for (let i = start + 1; i < end; i++) {
      const d = perpendicularDistance(points[i * 2], points[i * 2 + 1], ax, ay, bx, by)
      if (d > maxDist) { maxDist = d; maxIdx = i }
    }
    if (maxDist > tolerance) {
      result[maxIdx] = true
      simplify(start, maxIdx, result)
      simplify(maxIdx, end, result)
    }
  }

  const keep = new Array(len).fill(false)
  keep[0] = true
  keep[len - 1] = true
  simplify(0, len - 1, keep)

  const out: number[] = []
  for (let i = 0; i < len; i++) {
    if (keep[i]) { out.push(points[i * 2], points[i * 2 + 1]) }
  }
  return out
}

// ── Cursor helper (top-level, no re-creation) ──

function getCursorForTool(tool: string, spaceHeld: boolean, isPanning = false): string {
  if (spaceHeld) return isPanning ? 'grabbing' : 'grab'
  switch (tool) {
    case 'select': return 'default'
    case 'hand': return isPanning ? 'grabbing' : 'grab'
    case 'pen': return 'crosshair'
    case 'highlighter': return 'crosshair'
    case 'eraser': return 'none'
    case 'text': return 'text'
    case 'latex': return 'crosshair'
    case 'line': return 'crosshair'
    case 'arrow': return 'crosshair'
    case 'circle': return 'crosshair'
    case 'rect': return 'crosshair'
    default: return 'default'
  }
}

// ── Draggable LaTeX HTML overlay ──

function DraggableLatex({
  obj,
  scale,
  canDrag,
  selected,
  onDrop,
  onSelect,
  onScaleChange,
}: {
  obj: { id: string; latex: string; x: number; y: number; scale?: number }
  scale: number
  canDrag: boolean
  selected?: boolean
  onDrop: (x: number, y: number) => void
  onSelect?: () => void
  onScaleChange?: (s: number) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const resizing = useRef(false)
  const startPos = useRef({ cx: 0, cy: 0, ox: 0, oy: 0, origScale: 1 })
  const objScale = obj.scale || 1

  let html = ''
  try {
    html = katex.renderToString(obj.latex, {
      throwOnError: false,
      displayMode: true,
    })
  } catch {
    html = `<code>${obj.latex}</code>`
  }

  return (
    <div
      ref={ref}
      style={{
        position: 'absolute',
        left: obj.x * scale,
        top: obj.y * scale,
        zIndex: 2,
        cursor: 'default',
        pointerEvents: canDrag ? 'auto' : 'none',
        userSelect: 'none',
        background: 'transparent',
        padding: '2px 6px',
        borderRadius: 3,
        fontSize: 20,
        transform: `scale(${objScale})`,
        transformOrigin: 'top left',
        border: selected ? '2px solid #3b82f6' : '2px solid transparent',
      }}
      onClick={onSelect}
      onContextMenu={e => {
        e.preventDefault()
        e.stopPropagation()
        window.open('https://www.wolframalpha.com/input?i=' + encodeURIComponent(obj.latex), '_blank')
      }}
      onPointerDown={
        canDrag
          ? e => {
              e.stopPropagation()
              dragging.current = true
              startPos.current = {
                cx: e.clientX,
                cy: e.clientY,
                ox: obj.x,
                oy: obj.y,
                origScale: objScale,
              }
              e.currentTarget.setPointerCapture(e.pointerId)
            }
          : undefined
      }
      onPointerMove={
        canDrag
          ? e => {
              if (!dragging.current) return
              const dx = (e.clientX - startPos.current.cx) / scale
              const dy = (e.clientY - startPos.current.cy) / scale
              if (ref.current) {
                ref.current.style.left = `${(startPos.current.ox + dx) * scale}px`
                ref.current.style.top = `${(startPos.current.oy + dy) * scale}px`
              }
            }
          : undefined
      }
      onPointerUp={
        canDrag
          ? e => {
              if (!dragging.current) return
              dragging.current = false
              const dx = (e.clientX - startPos.current.cx) / scale
              const dy = (e.clientY - startPos.current.cy) / scale
              onDrop(startPos.current.ox + dx, startPos.current.oy + dy)
            }
          : undefined
      }
    >
      <span dangerouslySetInnerHTML={{ __html: html }} />
      {selected && onScaleChange && (
        <div
          style={{
            position: 'absolute', right: -6, bottom: -6, width: 10, height: 10,
            background: '#fff', border: '1.5px solid #3b82f6', cursor: 'nwse-resize', borderRadius: 1,
          }}
          onPointerDown={e => {
            e.stopPropagation()
            resizing.current = true
            startPos.current = { cx: e.clientX, cy: e.clientY, ox: obj.x, oy: obj.y, origScale: objScale }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={e => {
            if (!resizing.current) return
            const dy = e.clientY - startPos.current.cy
            const newScale = Math.max(0.3, startPos.current.origScale + dy / 100)
            if (ref.current) ref.current.style.transform = `scale(${newScale})`
          }}
          onPointerUp={e => {
            if (!resizing.current) return
            resizing.current = false
            const dy = e.clientY - startPos.current.cy
            const newScale = Math.max(0.3, startPos.current.origScale + dy / 100)
            onScaleChange(Math.round(newScale * 100) / 100)
          }}
        />
      )}
    </div>
  )
}

// ── Draggable Image overlay ──

function DraggableImage({
  img,
  scale,
  canDrag,
  selected,
  onSelect,
  onDrop,
  onResize,
}: {
  img: { id: string; dataUrl: string; x: number; y: number; width: number; height: number }
  scale: number
  canDrag: boolean
  selected: boolean
  onSelect: () => void
  onDrop: (x: number, y: number) => void
  onResize?: (w: number, h: number) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const resizingCorner = useRef<number | null>(null)
  const startPos = useRef({ cx: 0, cy: 0, ox: 0, oy: 0, ow: 0, oh: 0 })

  return (
    <div
      ref={ref}
      style={{
        position: 'absolute',
        left: img.x * scale,
        top: img.y * scale,
        width: img.width * scale,
        height: img.height * scale,
        zIndex: 2,
        pointerEvents: canDrag ? 'auto' : 'none',
        cursor: canDrag ? 'grab' : 'default',
        borderRadius: 4,
        overflow: 'visible',
        border: selected ? '2px solid #3b82f6' : '1px solid transparent',
        userSelect: 'none',
      }}
      onClick={onSelect}
      onPointerDown={canDrag ? e => {
        if (resizingCorner.current !== null) return
        e.stopPropagation()
        dragging.current = true
        startPos.current = { cx: e.clientX, cy: e.clientY, ox: img.x, oy: img.y, ow: img.width, oh: img.height }
        e.currentTarget.setPointerCapture(e.pointerId)
      } : undefined}
      onPointerMove={canDrag ? e => {
        if (resizingCorner.current !== null) return
        if (!dragging.current) return
        const dx = (e.clientX - startPos.current.cx) / scale
        const dy = (e.clientY - startPos.current.cy) / scale
        if (ref.current) {
          ref.current.style.left = `${(startPos.current.ox + dx) * scale}px`
          ref.current.style.top = `${(startPos.current.oy + dy) * scale}px`
        }
      } : undefined}
      onPointerUp={canDrag ? e => {
        if (resizingCorner.current !== null) return
        if (!dragging.current) return
        dragging.current = false
        const dx = (e.clientX - startPos.current.cx) / scale
        const dy = (e.clientY - startPos.current.cy) / scale
        onDrop(startPos.current.ox + dx, startPos.current.oy + dy)
      } : undefined}
    >
      <img src={img.dataUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} draggable={false} />
      {selected && onResize && (
        [['nwse-resize', 'right:-5px;bottom:-5px'], ['nesw-resize', 'left:-5px;bottom:-5px'], ['nesw-resize', 'right:-5px;top:-5px'], ['nwse-resize', 'left:-5px;top:-5px']].map(([cur, pos], i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              width: 10, height: 10,
              background: '#fff', border: '1.5px solid #3b82f6', cursor: cur, borderRadius: 1,
              ...Object.fromEntries(pos.split(';').map(s => { const [k, v] = s.split(':'); return [k, v] })),
            }}
            onPointerDown={e => {
              e.stopPropagation()
              e.preventDefault()
              resizingCorner.current = i
              startPos.current = { cx: e.clientX, cy: e.clientY, ox: img.x, oy: img.y, ow: img.width, oh: img.height }
              e.currentTarget.setPointerCapture(e.pointerId)
            }}
            onPointerMove={e => {
              if (resizingCorner.current !== i) return
              const dx = (e.clientX - startPos.current.cx) / scale
              const dy = (e.clientY - startPos.current.cy) / scale
              let nw = startPos.current.ow, nh = startPos.current.oh
              if (i === 0) { nw += dx; nh += dy }        // bottom-right
              else if (i === 1) { nw -= dx; nh += dy }   // bottom-left
              else if (i === 2) { nw += dx; nh -= dy }   // top-right
              else { nw -= dx; nh -= dy }                 // top-left
              if (e.shiftKey) { const ratio = startPos.current.ow / startPos.current.oh; nh = nw / ratio }
              nw = Math.max(20, nw); nh = Math.max(20, nh)
              if (ref.current) {
                ref.current.style.width = `${nw * scale}px`
                ref.current.style.height = `${nh * scale}px`
              }
            }}
            onPointerUp={e => {
              if (resizingCorner.current !== i) return
              resizingCorner.current = null
              const dx = (e.clientX - startPos.current.cx) / scale
              const dy = (e.clientY - startPos.current.cy) / scale
              let nw = startPos.current.ow, nh = startPos.current.oh
              if (i === 0) { nw += dx; nh += dy }
              else if (i === 1) { nw -= dx; nh += dy }
              else if (i === 2) { nw += dx; nh -= dy }
              else { nw -= dx; nh -= dy }
              if (e.shiftKey) { const ratio = startPos.current.ow / startPos.current.oh; nh = nw / ratio }
              onResize(Math.max(20, nw), Math.max(20, nh))
            }}
          />
        ))
      )}
    </div>
  )
}

// ── Shape rendering ──

function ShapeNode({
  shape,
  draggable,
  selected,
  onDragEnd,
  onClick,
  onResize,
}: {
  shape: ShapeObject
  draggable: boolean
  selected: boolean
  onDragEnd: (dx: number, dy: number) => void
  onClick: () => void
  onResize?: (params: Partial<LineParams> | Partial<CircleParams> | Partial<RectParams>) => void
}) {
  const handleDragEnd = (e: Konva.KonvaEventObject<MouseEvent>) => {
    let dx: number
    let dy: number
    switch (shape.shapeType) {
      case 'line':
      case 'arrow':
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
    stroke: selected ? '#3b82f6' : shape.color,
    strokeWidth: selected ? shape.width + 2 : shape.width,
    dash: shape.lineDash && shape.lineDash.length > 0 ? shape.lineDash : undefined,
    hitStrokeWidth: 20,
    draggable,
    onDragEnd: handleDragEnd,
    onClick,
  }

  const fillColor = shape.fill || undefined

  // Resize handle helper
  const HS = 8
  const handleProps = (cursor: string) => ({
    width: HS, height: HS, fill: '#ffffff', stroke: '#3b82f6', strokeWidth: 1.5,
    draggable: true, hitStrokeWidth: 10,
    onMouseEnter: (e: Konva.KonvaEventObject<MouseEvent>) => { e.target.getStage()!.container().style.cursor = cursor },
    onMouseLeave: (e: Konva.KonvaEventObject<MouseEvent>) => { e.target.getStage()!.container().style.cursor = 'default' },
  })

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
    case 'arrow': {
      const p = shape.params as LineParams
      return (
        <Arrow
          points={[p.x1, p.y1, p.x2, p.y2]}
          fill={shape.color}
          pointerLength={10}
          pointerWidth={8}
          {...common}
        />
      )
    }
    case 'circle': {
      const p = shape.params as CircleParams
      const bb = { x: p.cx - p.radius, y: p.cy - p.radius, w: p.radius * 2, h: p.radius * 2 }
      return (
        <>
          <Circle x={p.cx} y={p.cy} radius={p.radius} fill={fillColor} {...common} />
          {selected && onResize && ([
            [bb.x, bb.y, 'nwse-resize'] as const,
            [bb.x + bb.w, bb.y, 'nesw-resize'] as const,
            [bb.x, bb.y + bb.h, 'nesw-resize'] as const,
            [bb.x + bb.w, bb.y + bb.h, 'nwse-resize'] as const,
          ]).map(([hx, hy, cur], i) => (
            <Rect key={i} x={hx - HS / 2} y={hy - HS / 2} {...handleProps(cur)}
              onDragEnd={(e) => {
                const nx = e.target.x() + HS / 2
                const ny = e.target.y() + HS / 2
                const dist = Math.hypot(nx - p.cx, ny - p.cy)
                onResize({ radius: Math.max(5, dist) } as Partial<CircleParams>)
                e.target.position({ x: hx - HS / 2, y: hy - HS / 2 })
              }}
            />
          ))}
        </>
      )
    }
    case 'rect': {
      const p = shape.params as RectParams
      const corners = [
        [p.x, p.y, 'nwse-resize'] as const,
        [p.x + p.w, p.y, 'nesw-resize'] as const,
        [p.x, p.y + p.h, 'nesw-resize'] as const,
        [p.x + p.w, p.y + p.h, 'nwse-resize'] as const,
      ]
      return (
        <>
          <Rect x={p.x} y={p.y} width={p.w} height={p.h} fill={fillColor} {...common} />
          {selected && onResize && corners.map(([cx, cy, cur], i) => (
            <Rect key={i} x={cx - HS / 2} y={cy - HS / 2} {...handleProps(cur)}
              onDragEnd={(e) => {
                const nx = e.target.x() + HS / 2
                const ny = e.target.y() + HS / 2
                let newX = p.x, newY = p.y, newW = p.w, newH = p.h
                if (i === 0) { newX = nx; newY = ny; newW = p.x + p.w - nx; newH = p.y + p.h - ny }
                else if (i === 1) { newY = ny; newW = nx - p.x; newH = p.y + p.h - ny }
                else if (i === 2) { newX = nx; newW = p.x + p.w - nx; newH = ny - p.y }
                else { newW = nx - p.x; newH = ny - p.y }
                onResize({ x: newX, y: newY, w: Math.max(10, newW), h: Math.max(10, newH) } as Partial<RectParams>)
                e.target.position({ x: cx - HS / 2, y: cy - HS / 2 })
              }}
            />
          ))}
        </>
      )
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
    case 'arrow':
      return (
        <Arrow
          points={[start.x, start.y, end.x, end.y]}
          fill={color}
          pointerLength={10}
          pointerWidth={8}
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
  activeLineDash?: number[]
  eraserSize?: number
  shapeFill?: boolean
  textBold?: boolean
  textItalic?: boolean
  textUnderline?: boolean
  activeFontSize: number
  activeFontFamily: string
  boardState: BoardState
  currentPageId: string
  isSpaceHeld: boolean
  zoomLevel: number
  onToolChange: (tool: Tool) => void
  onBoardEvent?: (eventType: string, payload: unknown) => void
  replayRecorder?: ReplayRecorder
  annotationType?: string
  teacherCursor?: { x: number; y: number } | null
  remoteCursors?: Array<{ role: string; name: string; x: number; y: number }>
  pointerTrail?: number[]
  onCursorMove?: (x: number, y: number) => void
  stageRef: React.RefObject<Konva.Stage | null>
  viewport?: { left: number; top: number; width: number; height: number }
}

export function Board({
  width,
  height,
  activeTool,
  activeColor,
  activeWidth,
  activeLineDash,
  eraserSize = 20,
  shapeFill,
  textBold,
  textItalic,
  textUnderline,
  activeFontSize,
  activeFontFamily,
  boardState,
  currentPageId,
  isSpaceHeld,
  zoomLevel,
  onToolChange,
  onBoardEvent,
  replayRecorder,
  annotationType = 'check',
  teacherCursor,
  remoteCursors,
  pointerTrail,
  onCursorMove,
  stageRef,
  viewport,
}: BoardProps) {
  const [, forceRender] = useState(0)
  const pendingRender = useRef(false)
  const bump = useCallback(() => {
    if (pendingRender.current) return
    pendingRender.current = true
    requestAnimationFrame(() => {
      forceRender(n => n + 1)
      pendingRender.current = false
    })
  }, [])
  const scale = zoomLevel / 100
  // Refs to avoid stale closures in createTextInput
  const textBoldRef = useRef(textBold)
  const textItalicRef = useRef(textItalic)
  const textUnderlineRef = useRef(textUnderline)
  textBoldRef.current = textBold
  textItalicRef.current = textItalic
  textUnderlineRef.current = textUnderline
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const isSelecting = useRef(false)
  const selStart = useRef({ x: 0, y: 0 })
  const [selBox, setSelBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null)
  const [snapGuides, setSnapGuides] = useState<Array<{ x1: number; y1: number; x2: number; y2: number }>>([])

  // ── Shared relative pointer helper (used by eraser + getPos) ──
  const getRelPos = useCallback(
    (e: Konva.KonvaEventObject<PointerEvent | MouseEvent>) => {
      const stage = e.target.getStage()
      return stage?.getRelativePointerPosition() ?? null
    },
    [],
  )

  // ── Pointer position: logical coords (clamped to board bounds, snap if Ctrl) ──
  const getPos = useCallback(
    (e: Konva.KonvaEventObject<PointerEvent>) => {
      const rel = getRelPos(e)
      if (!rel) return null
      let x = Math.max(0, Math.min(width, rel.x))
      let y = Math.max(0, Math.min(height, rel.y))
      if (e.evt.ctrlKey || e.evt.metaKey) {
        x = Math.round(x / 20) * 20
        y = Math.round(y / 20) * 20
      }
      return { x, y }
    },
    [getRelPos, width, height],
  )

  const currentPage = boardState.getPage(currentPageId)

  // ── Snap guides helper (reserved for drag alignment) ──
  const SNAP_THRESHOLD = 5; void SNAP_THRESHOLD
  const computeSnapGuides = useCallback((draggedId: string, newX: number, newY: number) => {
    if (!currentPage) { setSnapGuides([]); return { x: newX, y: newY } }
    const guides: Array<{ x1: number; y1: number; x2: number; y2: number }> = []
    const targets: Array<{ x: number; y: number }> = []
    for (const t of currentPage.texts) { if (t.id !== draggedId) targets.push({ x: t.x, y: t.y }) }
    for (const l of currentPage.latexObjects) { if (l.id !== draggedId) targets.push({ x: l.x, y: l.y }) }
    for (const a of currentPage.annotations) { if (a.id !== draggedId) targets.push({ x: a.x, y: a.y }) }
    for (const sn of currentPage.stickyNotes) { if (sn.id !== draggedId) targets.push({ x: sn.x, y: sn.y }) }
    for (const img of currentPage.images) { if (img.id !== draggedId) targets.push({ x: img.x, y: img.y }) }

    let snappedX = newX, snappedY = newY
    for (const t of targets) {
      if (Math.abs(t.x - newX) < SNAP_THRESHOLD) {
        snappedX = t.x
        guides.push({ x1: t.x, y1: 0, x2: t.x, y2: height })
      }
      if (Math.abs(t.y - newY) < SNAP_THRESHOLD) {
        snappedY = t.y
        guides.push({ x1: 0, y1: t.y, x2: width, y2: t.y })
      }
    }
    setSnapGuides(guides)
    return { x: snappedX, y: snappedY }
  }, [currentPage, height, width])

  const clearSnapGuides = useCallback(() => setSnapGuides([]), [])

  // ── Pen refs ──
  const [textareaOpen, setTextareaOpen] = useState(false)
  const isDrawing = useRef(false)
  const penPoints = useRef<number[]>([])
  const penColor = useRef(activeColor)
  const penWidth = useRef(activeWidth)
  const penIsHighlighter = useRef(false)

  // ── Shape refs ──
  const isDrawingShape = useRef(false)
  const shapeStart = useRef({ x: 0, y: 0 })
  const shapeEnd = useRef({ x: 0, y: 0 })
  const shapeTool = useRef<Tool>('line')
  const shapeColor = useRef(activeColor)
  const shapeWidthRef = useRef(activeWidth)
  const shapeLineDashRef = useRef<number[]>(activeLineDash ?? [])

  // ── Eraser drag ref ──
  const isErasing = useRef(false)
  const [eraserPos, setEraserPos] = useState<{ x: number; y: number } | null>(null)

  // ── LaTeX modal state ──
  const [latexPos, setLatexPos] = useState<{ x: number; y: number } | null>(
    null,
  )
  // ── Graph modal state ──
  const [graphPos, setGraphPos] = useState<{ x: number; y: number } | null>(null)

  // ── Background image for homework checker ──
  const [bgImage, setBgImage] = useState<HTMLImageElement | null>(null)
  useEffect(() => {
    if (!currentPage?.backgroundImage) { setBgImage(null); return }
    const img = new window.Image()
    img.src = currentPage.backgroundImage
    img.onload = () => setBgImage(img)
  }, [currentPage?.backgroundImage])

  // Cancel everything on page switch
  useEffect(() => {
    isDrawing.current = false
    penPoints.current = []
    isDrawingShape.current = false
    isErasing.current = false
    setLatexPos(null)
    setSelectedId(null)
    document
      .querySelector('[data-board-container]')
      ?.querySelectorAll('.board-text-input')
      .forEach(ta => ta.remove())
  }, [currentPageId])

  // ── Group-drag state ──
  const isDraggingSelectedRef = useRef(false)
  const dragStartPos = useRef({ x: 0, y: 0 })

  // Cancel all in-progress gestures on tool switch
  useEffect(() => {
    if (activeTool !== 'select') {
      setSelectedId(null)
      isSelecting.current = false
      setSelBox(null)
    }
    if (activeTool !== 'eraser') setEraserPos(null)
    // Abort mid-stroke / mid-shape without committing
    isDrawing.current = false
    penPoints.current = []
    isDrawingShape.current = false
    isErasing.current = false
    isDraggingSelectedRef.current = false
  }, [activeTool])

  // ── Grid renderer (viewport-culled) ──
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark'
  const vp = viewport
  const gridElement = useMemo(() => {
    if (!currentPage || currentPage.gridType === 'blank') return null
    if (width === 0 || height === 0) return null
    const gt = currentPage.gridType
    const cs = getComputedStyle(document.documentElement)
    const minor = cs.getPropertyValue('--grid-minor').trim() || (isDark ? '#2a2a4a' : '#e2e8f0')
    const major = cs.getPropertyValue('--grid-major').trim() || (isDark ? '#3a3a5a' : '#cbd5e1')
    const dotC = cs.getPropertyValue('--grid-dot').trim() || (isDark ? '#3a3a5a' : '#d0d0d0')
    const margin = 40
    const sx = vp ? Math.max(0, Math.floor((vp.left / scale - margin) / 20) * 20) : 0
    const sy = vp ? Math.max(0, Math.floor((vp.top / scale - margin) / 20) * 20) : 0
    const ex = vp ? Math.min(width, (vp.left + vp.width) / scale + margin) : width
    const ey = vp ? Math.min(height, (vp.top + vp.height) / scale + margin) : height
    return (
      <Shape
        sceneFunc={(ctx) => {
          if (gt === 'dots') {
            ctx.fillStyle = dotC
            for (let x = sx || 20; x < ex; x += 20) for (let y = sy || 20; y < ey; y += 20) { ctx.beginPath(); ctx.arc(x, y, 0.8, 0, Math.PI * 2); ctx.fill() }
          } else if (gt === 'grid') {
            ctx.strokeStyle = minor; ctx.lineWidth = 0.5
            for (let x = sx || 20; x < ex; x += 20) { ctx.beginPath(); ctx.moveTo(x, sy); ctx.lineTo(x, ey); ctx.stroke() }
            for (let y = sy || 20; y < ey; y += 20) { ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(ex, y); ctx.stroke() }
            ctx.strokeStyle = major; ctx.lineWidth = 1
            for (let x = Math.ceil((sx || 0) / 100) * 100; x < ex; x += 100) { ctx.beginPath(); ctx.moveTo(x, sy); ctx.lineTo(x, ey); ctx.stroke() }
            for (let y = Math.ceil((sy || 0) / 100) * 100; y < ey; y += 100) { ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(ex, y); ctx.stroke() }
          } else if (gt === 'grid-lg') {
            ctx.strokeStyle = minor; ctx.lineWidth = 0.5
            for (let x = Math.ceil((sx || 0) / 40) * 40; x < ex; x += 40) { ctx.beginPath(); ctx.moveTo(x, sy); ctx.lineTo(x, ey); ctx.stroke() }
            for (let y = Math.ceil((sy || 0) / 40) * 40; y < ey; y += 40) { ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(ex, y); ctx.stroke() }
          } else if (gt === 'lined') {
            ctx.strokeStyle = isDark ? '#3a3a5a' : '#c8d8f0'; ctx.lineWidth = 0.5
            for (let y = Math.ceil((sy || 0) / 30) * 30; y < ey; y += 30) { ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(ex, y); ctx.stroke() }
          } else if (gt === 'millimeter') {
            ctx.strokeStyle = isDark ? '#252545' : '#eef0f4'; ctx.lineWidth = 0.3
            for (let x = Math.ceil((sx || 0) / 2) * 2; x < ex; x += 2) { ctx.beginPath(); ctx.moveTo(x, sy); ctx.lineTo(x, ey); ctx.stroke() }
            for (let y = Math.ceil((sy || 0) / 2) * 2; y < ey; y += 2) { ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(ex, y); ctx.stroke() }
            ctx.strokeStyle = minor; ctx.lineWidth = 0.5
            for (let x = Math.ceil((sx || 0) / 10) * 10; x < ex; x += 10) { ctx.beginPath(); ctx.moveTo(x, sy); ctx.lineTo(x, ey); ctx.stroke() }
            for (let y = Math.ceil((sy || 0) / 10) * 10; y < ey; y += 10) { ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(ex, y); ctx.stroke() }
            ctx.strokeStyle = major; ctx.lineWidth = 1
            for (let x = Math.ceil((sx || 0) / 20) * 20; x < ex; x += 20) { ctx.beginPath(); ctx.moveTo(x, sy); ctx.lineTo(x, ey); ctx.stroke() }
            for (let y = Math.ceil((sy || 0) / 20) * 20; y < ey; y += 20) { ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(ex, y); ctx.stroke() }
          } else if (gt === 'isometric') {
            ctx.strokeStyle = minor; ctx.lineWidth = 0.4
            const step = 20
            for (let x = sx; x < ex + ey; x += step) { ctx.beginPath(); ctx.moveTo(x, sy); ctx.lineTo(x - (ey - sy), ey); ctx.stroke() }
            for (let x = sx - (ey - sy); x < ex; x += step) { ctx.beginPath(); ctx.moveTo(x, sy); ctx.lineTo(x + (ey - sy), ey); ctx.stroke() }
            for (let y = Math.ceil((sy || 0) / step) * step; y < ey; y += step) { ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(ex, y); ctx.stroke() }
          }
        }}
        listening={false}
      />
    )
  }, [width, height, currentPage?.gridType, isDark, vp?.left, vp?.top, vp?.width, vp?.height, scale])

  // ── Selected objects bounding box (reused for handles and QuickActionsBar) ──
  const selectedBBox = useMemo(() => {
    if (selectedIds.length === 0 || !currentPage) return null
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    const expand = (x: number, y: number) => { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y) }
    for (const id of selectedIds) {
      for (const s of currentPage.strokes) if (s.id === id && s.points.length >= 2) { for (let i = 0; i < s.points.length; i += 2) expand(s.points[i], s.points[i + 1]) }
      for (const t of currentPage.texts) if (t.id === id) expand(t.x, t.y)
      for (const l of currentPage.latexObjects) if (l.id === id) expand(l.x, l.y)
      for (const a of currentPage.annotations) if (a.id === id) expand(a.x, a.y)
    }
    if (minX === Infinity) return null
    return { x: minX, y: minY, w: maxX - minX, h: maxY - minY }
  }, [selectedIds, currentPage])

  // ── Text tool: create DOM textarea via HTML overlay click ──
  const createTextInput = useCallback(
    (x: number, y: number) => {
      const container = document.querySelector('[data-board-container]')
      if (!container) return

      // Remove existing
      container
        .querySelectorAll('.board-text-input')
        .forEach(el => el.remove())

      const ta = document.createElement('textarea')
      ta.className = 'board-text-input'
      ta.placeholder = 'Type text...'
      ta.style.cssText = `
        position:absolute;
        left:${x * scale}px;
        top:${y * scale}px;
        font-size:${activeFontSize * scale}px;
        color:${activeColor};
        background:var(--bg-input, rgba(255,255,255,0.95));
        border:2px solid #3b82f6;
        outline:none;
        resize:both;
        font-family:${activeFontFamily};
        line-height:1.4;
        min-width:${150 * scale}px;
        min-height:${activeFontSize * 2.5 * scale}px;
        padding:${6 * scale}px ${8 * scale}px;
        z-index:20;
        border-radius:4px;
        box-shadow:0 2px 8px rgba(0,0,0,0.15);
      `
      container.appendChild(ta)
      setTextareaOpen(true)
      requestAnimationFrame(() => ta.focus())

      let done = false
      const submit = () => {
        if (done) return
        done = true
        setTextareaOpen(false)
        const value = ta.value.trim()
        if (value) {
          const textObj = {
            id: crypto.randomUUID(),
            text: value,
            x,
            y,
            fontSize: activeFontSize,
            color: activeColor,
            fontFamily: activeFontFamily,
            fontWeight: textBoldRef.current ? 'bold' as const : undefined,
            fontStyle: textItalicRef.current ? 'italic' as const : undefined,
            textDecoration: textUnderlineRef.current ? 'underline' as const : undefined,
          }
          boardState.addText(currentPageId, textObj)
          onBoardEvent?.('add_text', textObj)
          replayRecorder?.record('text_add', textObj)
          bump()
        }
        if (ta.parentNode) ta.remove()
        onToolChange('select')
      }

      ta.addEventListener('keydown', e => {
        e.stopPropagation()
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault()
          submit()
        }
        if (e.key === 'Escape') {
          done = true
          ta.remove()
        }
      })

      ta.addEventListener('blur', () => {
        if (!done) submit()
      })
    },
    [activeFontSize, activeFontFamily, activeColor, boardState, currentPageId, bump, scale, onToolChange, onBoardEvent],
  )

  // ── Edit existing text (double-click) ──
  const editTextInput = useCallback(
    (textObj: { id: string; text: string; x: number; y: number; fontSize: number; color: string; fontFamily: string }) => {
      const container = document.querySelector('[data-board-container]')
      if (!container) return

      container.querySelectorAll('.board-text-input').forEach(el => el.remove())

      const ta = document.createElement('textarea')
      ta.className = 'board-text-input'
      ta.value = textObj.text
      ta.style.cssText = `
        position:absolute;
        left:${textObj.x * scale}px;
        top:${textObj.y * scale}px;
        font-size:${textObj.fontSize * scale}px;
        color:${textObj.color};
        background:var(--bg-input, rgba(255,255,255,0.95));
        border:2px solid #3b82f6;
        outline:none;
        resize:both;
        font-family:${textObj.fontFamily || 'sans-serif'};
        line-height:1.4;
        min-width:${150 * scale}px;
        min-height:${textObj.fontSize * 2.5 * scale}px;
        padding:${6 * scale}px ${8 * scale}px;
        z-index:20;
        border-radius:4px;
        box-shadow:0 2px 8px rgba(0,0,0,0.15);
      `
      container.appendChild(ta)
      setTextareaOpen(true)
      requestAnimationFrame(() => { ta.focus(); ta.select() })

      let done = false
      const submit = () => {
        if (done) return
        done = true
        setTextareaOpen(false)
        const value = ta.value.trim()
        if (value) {
          boardState.updateTextContent(currentPageId, textObj.id, value)
          bump()
        }
        if (ta.parentNode) ta.remove()
      }

      ta.addEventListener('keydown', e => {
        e.stopPropagation()
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit() }
        if (e.key === 'Escape') { done = true; ta.remove(); setTextareaOpen(false) }
      })
      ta.addEventListener('blur', () => { if (!done) submit() })
    },
    [boardState, currentPageId, bump, scale],
  )

  // ── Erase in radius (multi-point hit test matching eraserSize) ──
  const eraseAtPos = useCallback(
    (e: Konva.KonvaEventObject<PointerEvent>) => {
      const stage = e.target.getStage()
      if (!stage) return
      const rel = getRelPos(e)
      if (!rel) return
      setEraserPos({ x: rel.x, y: rel.y })
      const r = eraserSize / 2
      const screenPoints = [
        { x: rel.x * scale, y: rel.y * scale },
        { x: (rel.x - r) * scale, y: rel.y * scale },
        { x: (rel.x + r) * scale, y: rel.y * scale },
        { x: rel.x * scale, y: (rel.y - r) * scale },
        { x: rel.x * scale, y: (rel.y + r) * scale },
      ]
      const toRemove = new Set<string>()
      for (const p of screenPoints) {
        const hit = stage.getIntersection(p)
        if (hit) {
          const name = hit.name()
          if (name?.startsWith('stroke-') || name?.startsWith('text-') || name?.startsWith('ann-') || name?.startsWith('stk-')) {
            toRemove.add(name)
          }
        }
      }
      if (toRemove.size > 0) {
        for (const name of toRemove) {
          if (name.startsWith('stroke-')) boardState.removeStroke(currentPageId, name.slice(7))
          else if (name.startsWith('text-')) boardState.removeText(currentPageId, name.slice(5))
          else if (name.startsWith('ann-')) boardState.removeAnnotation(currentPageId, name.slice(4))
          else if (name.startsWith('stk-')) boardState.removeSticker(currentPageId, name.slice(4))
        }
        bump()
      }
    },
    [getRelPos, boardState, currentPageId, bump, scale, eraserSize],
  )

  // ── Finish pen stroke ──
  const finishPenStroke = useCallback(() => {
    if (!isDrawing.current) return
    isDrawing.current = false
    const pts = penPoints.current
    if (pts.length === 2) pts.push(pts[0] + 0.1, pts[1] + 0.1)
    if (pts.length >= 4) {
      const simplified = simplifyPoints(pts.slice(), 1.5)
      const stroke = {
        id: crypto.randomUUID(),
        points: simplified,
        color: penColor.current,
        width: penWidth.current,
        isHighlighter: penIsHighlighter.current || undefined,
      }
      boardState.addStroke(currentPageId, stroke)
      onBoardEvent?.('add_stroke', stroke)
      replayRecorder?.record('stroke_end', stroke)
    }
    penPoints.current = []
    bump()
  }, [boardState, currentPageId, bump, onBoardEvent, replayRecorder])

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
      case 'arrow':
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

    const shape = {
      id: crypto.randomUUID(),
      shapeType: tool as 'line' | 'arrow' | 'circle' | 'rect',
      params,
      color: shapeColor.current,
      width: shapeWidthRef.current,
      lineDash: shapeLineDashRef.current.length > 0 ? shapeLineDashRef.current : undefined,
      fill: shapeFill ? shapeColor.current + '26' : undefined,  // 15% opacity hex
    }
    boardState.addShape(currentPageId, shape)
    onBoardEvent?.('add_shape', shape)
    replayRecorder?.record('shape_add', shape)
    bump()
    onToolChange('select')
  }, [boardState, currentPageId, bump, onToolChange, onBoardEvent, replayRecorder, shapeFill])

  // ── Global pointer up (catches off-stage releases) ──
  useEffect(() => {
    const handleUp = () => {
      isErasing.current = false
      isDraggingSelectedRef.current = false
      if (isSelecting.current) {
        isSelecting.current = false
        setSelBox(null)
      }
      if (isDrawing.current) finishPenStroke()
      else if (isDrawingShape.current) finishShape()
    }
    window.addEventListener('pointerup', handleUp)
    return () => window.removeEventListener('pointerup', handleUp)
  }, [finishPenStroke, finishShape])

  // ── Clipboard for copy/paste (universal: all object types, deep-cloned) ──
  type ClipboardItem = { type: string; data: Record<string, unknown> }
  const clipboardRef = useRef<ClipboardItem[]>([])

  const collectSelectedObjects = useCallback((ids: string[]): ClipboardItem[] => {
    const page = boardState.getPage(currentPageId)
    if (!page) return []
    return ids.map(id => {
      for (const s of page.strokes) if (s.id === id) return { type: 'stroke', data: JSON.parse(JSON.stringify(s)) }
      for (const t of page.texts) if (t.id === id) return { type: 'text', data: JSON.parse(JSON.stringify(t)) }
      for (const l of page.latexObjects) if (l.id === id) return { type: 'latex', data: JSON.parse(JSON.stringify(l)) }
      for (const sh of page.shapes) if (sh.id === id) return { type: 'shape', data: JSON.parse(JSON.stringify(sh)) }
      for (const img of page.images ?? []) if (img.id === id) return { type: 'image', data: JSON.parse(JSON.stringify(img)) }
      for (const g of page.gifs ?? []) if (g.id === id) return { type: 'gif', data: JSON.parse(JSON.stringify(g)) }
      for (const st of page.stickers ?? []) if (st.id === id) return { type: 'sticker', data: JSON.parse(JSON.stringify(st)) }
      for (const a of page.annotations ?? []) if (a.id === id) return { type: 'annotation', data: JSON.parse(JSON.stringify(a)) }
      for (const sn of page.stickyNotes ?? []) if (sn.id === id) return { type: 'stickyNote', data: JSON.parse(JSON.stringify(sn)) }
      return null
    }).filter((x): x is ClipboardItem => x !== null)
  }, [boardState, currentPageId])

  const pasteClipboardItems = useCallback((items: ClipboardItem[]) => {
    const pastedIds: string[] = []
    for (const item of items) {
      const newId = crypto.randomUUID()
      const data: Record<string, unknown> = { ...item.data, id: newId }
      if (data.x != null) data.x = (data.x as number) + 20
      if (data.y != null) data.y = (data.y as number) + 20
      if (Array.isArray(data.points)) data.points = (data.points as number[]).map(p => (p as number) + 20)
      switch (item.type) {
        case 'stroke': boardState.addStroke(currentPageId, data as never); break
        case 'text': boardState.addText(currentPageId, data as never); break
        case 'latex': boardState.addLatex(currentPageId, data as never); break
        case 'shape': boardState.addShape(currentPageId, data as never); break
        case 'image': boardState.addImage(currentPageId, data as never); break
        case 'gif': boardState.addGif(currentPageId, data as never); break
        case 'sticker': boardState.addSticker(currentPageId, data as never); break
        case 'annotation': boardState.addAnnotation(currentPageId, data as never); break
        case 'stickyNote': boardState.addStickyNote(currentPageId, data as never); break
      }
      pastedIds.push(newId)
    }
    if (pastedIds.length > 0) {
      setSelectedId(pastedIds[pastedIds.length - 1])
      setSelectedIds(pastedIds)
    }
    bump()
  }, [boardState, currentPageId, bump])

  // ── Delete / Escape for selected objects ──
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return
      // Prevent browser defaults for our shortcuts
      if ((e.ctrlKey || e.metaKey) && ['d', 'p'].includes(e.key.toLowerCase())) {
        e.preventDefault()
      }
      if (e.key === 'Escape') {
        setSelectedId(null)
        setSelectedIds([])
        return
      }
      // Copy
      if ((e.ctrlKey || e.metaKey) && e.key === 'c' && (selectedId || selectedIds.length > 0)) {
        e.preventDefault(); e.stopPropagation()
        const ids = selectedIds.length > 0 ? selectedIds : [selectedId!]
        clipboardRef.current = collectSelectedObjects(ids)
        return
      }
      // Paste
      if ((e.ctrlKey || e.metaKey) && e.key === 'v' && clipboardRef.current.length > 0) {
        e.preventDefault(); e.stopPropagation()
        pasteClipboardItems(clipboardRef.current)
        return
      }
      // Duplicate
      if ((e.ctrlKey || e.metaKey) && e.key === 'd' && (selectedId || selectedIds.length > 0)) {
        e.preventDefault(); e.stopPropagation()
        const ids = selectedIds.length > 0 ? selectedIds : [selectedId!]
        const items = collectSelectedObjects(ids)
        pasteClipboardItems(items)
        return
      }
      // Multi-delete
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIds.length > 0) {
        e.preventDefault(); e.stopPropagation()
        const page = boardState.getPage(currentPageId)
        if (!page) return
        for (const sid of selectedIds) {
          if (page.strokes.some(s => s.id === sid)) boardState.removeStroke(currentPageId, sid)
          else if (page.texts.some(t => t.id === sid)) boardState.removeText(currentPageId, sid)
          else if (page.latexObjects.some(o => o.id === sid)) boardState.removeLatex(currentPageId, sid)
          else if (page.annotations.some(a => a.id === sid)) boardState.removeAnnotation(currentPageId, sid)
        }
        setSelectedIds([])
        bump()
        return
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault()
        const page = boardState.getPage(currentPageId)
        if (!page) return
        if (page.strokes.some(s => s.id === selectedId)) {
          boardState.removeStroke(currentPageId, selectedId)
        } else if (page.texts.some(t => t.id === selectedId)) {
          boardState.removeText(currentPageId, selectedId)
        } else if (page.shapes.some(s => s.id === selectedId)) {
          boardState.removeShape(currentPageId, selectedId)
        } else if (page.latexObjects.some(o => o.id === selectedId)) {
          boardState.removeLatex(currentPageId, selectedId)
        } else if (page.annotations.some(a => a.id === selectedId)) {
          boardState.removeAnnotation(currentPageId, selectedId)
        } else if (page.images.some(i => i.id === selectedId)) {
          boardState.removeImage(currentPageId, selectedId)
        } else if (page.stickers.some(s => s.id === selectedId)) {
          boardState.removeSticker(currentPageId, selectedId)
        } else if (page.gifs.some(g => g.id === selectedId)) {
          boardState.removeGif(currentPageId, selectedId)
        }
        setSelectedId(null)
        bump()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [selectedId, selectedIds, boardState, currentPageId, bump, collectSelectedObjects, pasteClipboardItems])

  // ── Stage pointer handlers (pen, eraser, shapes — NOT text/latex) ──
  const handlePointerDown = useCallback(
    (e: Konva.KonvaEventObject<PointerEvent>) => {
      if (e.evt.button !== 0 || isSpaceHeld) return
      const pos = getPos(e)
      if (!pos) return

      // Non-select tools: skip selection logic entirely
      if (activeTool !== 'select') {
        isDraggingSelectedRef.current = false
      }

      switch (activeTool) {
        case 'select': {
          // Walk up from the clicked target to find an interactive object id
          let node: Konva.Node | null = e.target
          let hitObject = false
          let hitId: string | null = null
          while (node && node !== e.target.getStage()) {
            const n = node.name?.() ?? ''
            if (n && n !== 'background') {
              hitObject = true
              // Extract id from "stroke-xxx", "text-xxx", etc.
              const dash = n.indexOf('-')
              if (dash > 0) hitId = n.slice(dash + 1)
              break
            }
            if (node.draggable?.()) {
              hitObject = true
              // Try to get id from node attrs
              hitId = (node.attrs?.id as string) ?? null
              break
            }
            node = node.parent
          }
          if (hitObject && hitId) {
            // Select and start drag for clicked object(s)
            if (!selectedIds.includes(hitId)) {
              setSelectedId(hitId)
              setSelectedIds([hitId])
            }
            isDraggingSelectedRef.current = true
            dragStartPos.current = { x: pos.x, y: pos.y }
          } else {
            setSelectedId(null)
            setSelectedIds([])
            isSelecting.current = true
            selStart.current = { x: pos.x, y: pos.y }
            setSelBox({ x: pos.x, y: pos.y, w: 0, h: 0 })
          }
          break
        }
        case 'pen':
        case 'highlighter':
          isDrawing.current = true
          penColor.current = activeColor
          penWidth.current = activeTool === 'highlighter' ? activeWidth * 4 : activeWidth
          penIsHighlighter.current = activeTool === 'highlighter'
          penPoints.current = [pos.x, pos.y]
          bump()
          break
        case 'eraser':
          isErasing.current = true
          eraseAtPos(e)
          break
        case 'line':
        case 'arrow':
        case 'circle':
        case 'rect':
          isDrawingShape.current = true
          shapeTool.current = activeTool
          shapeColor.current = activeColor
          shapeWidthRef.current = activeWidth
          shapeLineDashRef.current = activeLineDash ?? []
          shapeStart.current = { x: pos.x, y: pos.y }
          shapeEnd.current = { x: pos.x, y: pos.y }
          bump()
          break
      }
    },
    [activeTool, activeColor, activeWidth, activeLineDash, bump, isSpaceHeld, getPos, eraseAtPos, selectedIds],
  )

  const handlePointerMove = useCallback(
    (e: Konva.KonvaEventObject<PointerEvent>) => {
      // Update eraser cursor position
      if (activeTool === 'eraser') {
        const rel = getRelPos(e)
        if (rel) setEraserPos({ x: rel.x, y: rel.y })
      }
      if (isErasing.current) {
        eraseAtPos(e)
        return
      }
      const pos = getPos(e)
      if (!pos) return

      onCursorMove?.(pos.x, pos.y)

      // Group drag: move all selected objects together
      const activeSelection = selectedIds.length > 0 ? selectedIds : selectedId ? [selectedId] : []
      if (isDraggingSelectedRef.current && activeSelection.length > 0 && currentPage) {
        const dx = pos.x - dragStartPos.current.x
        const dy = pos.y - dragStartPos.current.y
        if (dx !== 0 || dy !== 0) {
          for (const id of activeSelection) {
            const stroke = currentPage.strokes.find(s => s.id === id)
            if (stroke) { for (let pi = 0; pi < stroke.points.length; pi += 2) { stroke.points[pi] += dx; stroke.points[pi + 1] += dy } }
            const text = currentPage.texts.find(t => t.id === id)
            if (text) { boardState.updateTextPosition(currentPageId, id, text.x + dx, text.y + dy) }
            const latex = currentPage.latexObjects.find(l => l.id === id)
            if (latex) { boardState.updateLatexPosition(currentPageId, id, latex.x + dx, latex.y + dy) }
            const ann = currentPage.annotations.find(a => a.id === id)
            if (ann) { ann.x += dx; ann.y += dy }
            if (currentPage.shapes.some(s => s.id === id)) { boardState.updateShapePosition(currentPageId, id, dx, dy) }
            const img = currentPage.images.find(i => i.id === id)
            if (img) { boardState.updateImagePosition(currentPageId, id, img.x + dx, img.y + dy) }
            const sn = (currentPage.stickyNotes ?? []).find(s => s.id === id)
            if (sn) { boardState.updateStickyNotePosition(currentPageId, id, sn.x + dx, sn.y + dy) }
            const stk = (currentPage.stickers ?? []).find(s => s.id === id)
            if (stk) { stk.x += dx; stk.y += dy }
            const gif = (currentPage.gifs ?? []).find(g => g.id === id)
            if (gif) { boardState.updateGifPosition(currentPageId, id, gif.x + dx, gif.y + dy) }
          }
          dragStartPos.current = { x: pos.x, y: pos.y }
          bump()
        }
        return
      }

      if (isSelecting.current) {
        const sx = Math.min(selStart.current.x, pos.x)
        const sy = Math.min(selStart.current.y, pos.y)
        const sw = Math.abs(pos.x - selStart.current.x)
        const sh = Math.abs(pos.y - selStart.current.y)
        setSelBox({ x: sx, y: sy, w: sw, h: sh })
        return
      }

      if (isDrawing.current) {
        penPoints.current.push(pos.x, pos.y)
        bump()
      } else if (isDrawingShape.current) {
        let endPos = { x: pos.x, y: pos.y }
        if (e.evt.shiftKey) {
          const s = shapeStart.current
          const dx = pos.x - s.x
          const dy = pos.y - s.y
          if (shapeTool.current === 'line' || shapeTool.current === 'arrow') {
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
    [activeTool, bump, getPos, getRelPos, eraseAtPos, selectedIds, currentPage, boardState, currentPageId],
  )

  const handlePointerUp = useCallback(() => {
    isDraggingSelectedRef.current = false
    isErasing.current = false
    if (isSelecting.current && selBox) {
      isSelecting.current = false
      // Find all objects inside selection box
      const box = selBox
      if (box.w > 5 && box.h > 5 && currentPage) {
        const ids: string[] = []
        const inBox = (x: number, y: number) => x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h
        for (const s of currentPage.strokes) {
          if (s.points.length >= 2 && inBox(s.points[0], s.points[1])) ids.push(s.id)
        }
        for (const t of currentPage.texts) { if (inBox(t.x, t.y)) ids.push(t.id) }
        for (const l of currentPage.latexObjects) { if (inBox(l.x, l.y)) ids.push(l.id) }
        for (const a of currentPage.annotations) { if (inBox(a.x, a.y)) ids.push(a.id) }
        for (const sh of currentPage.shapes) {
          const params = sh.params as any
          if ('x' in params && 'y' in params && inBox(params.x, params.y)) ids.push(sh.id)
          else if ('cx' in params && 'cy' in params && inBox(params.cx, params.cy)) ids.push(sh.id)
          else if ('x1' in params && 'y1' in params && inBox(params.x1, params.y1)) ids.push(sh.id)
        }
        for (const img of currentPage.images ?? []) { if (inBox(img.x, img.y)) ids.push(img.id) }
        for (const stk of currentPage.stickers ?? []) { if (inBox(stk.x, stk.y)) ids.push(stk.id) }
        setSelectedIds(ids)
        if (ids.length === 1) setSelectedId(ids[0])
        else setSelectedId(null)
      }
      setSelBox(null)
      return
    }
    if (isDrawing.current) finishPenStroke()
    else if (isDrawingShape.current) finishShape()
  }, [finishPenStroke, finishShape, selBox, currentPage])

  // ── FPS counter (dev only) ──
  const fpsRef = useRef(0)
  const fpsDisplayRef = useRef(0)
  useEffect(() => {
    if (!import.meta.env.DEV) return
    const id = setInterval(() => { fpsDisplayRef.current = fpsRef.current; fpsRef.current = 0 }, 1000)
    return () => clearInterval(id)
  }, [])

  // ── Render ──
  if (width === 0 || height === 0 || !currentPage) return null
  if (import.meta.env.DEV) fpsRef.current++

  const { strokes, texts, latexObjects, shapes, graphs, annotations, images, stickers, gifs, notebooks, rulers, stickyNotes, connectors } = currentPage
  const canDrag = activeTool === 'select'
  const cursor = getCursorForTool(activeTool, isSpaceHeld)

  return (
    <>
      <div
        data-board-container
        style={{
          position: 'relative',
          width: width * scale,
          height: height * scale,
          boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        }}
      >
        {/* TEXT TOOL OVERLAY — captures clicks ABOVE Stage */}
        {activeTool === 'text' && !textareaOpen && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 5,
              cursor: 'default',
            }}
            onClick={e => {
              const rect = e.currentTarget.getBoundingClientRect()
              const x = (e.clientX - rect.left) / scale
              const y = (e.clientY - rect.top) / scale
              createTextInput(x, y)
            }}
          />
        )}

        {/* LATEX TOOL OVERLAY — captures clicks ABOVE Stage */}
        {activeTool === 'latex' && !latexPos && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 5,
              cursor: 'crosshair',
            }}
            onClick={e => {
              const rect = e.currentTarget.getBoundingClientRect()
              const x = (e.clientX - rect.left) / scale
              const y = (e.clientY - rect.top) / scale
              setLatexPos({ x, y })
            }}
          />
        )}

        {/* GRAPH TOOL OVERLAY */}
        {activeTool === 'graph' && !graphPos && (
          <div
            style={{ position: 'absolute', inset: 0, zIndex: 5, cursor: 'crosshair' }}
            onClick={e => {
              const rect = e.currentTarget.getBoundingClientRect()
              const x = (e.clientX - rect.left) / scale
              const y = (e.clientY - rect.top) / scale
              setGraphPos({ x, y })
            }}
          />
        )}

        {/* ANNOTATE TOOL OVERLAY */}
        {activeTool === 'annotate' && (
          <div
            style={{ position: 'absolute', inset: 0, zIndex: 5, cursor: 'pointer' }}
            onClick={e => {
              const rect = e.currentTarget.getBoundingClientRect()
              const x = (e.clientX - rect.left) / scale
              const y = (e.clientY - rect.top) / scale
              boardState.addAnnotation(currentPageId, {
                id: crypto.randomUUID(),
                type: annotationType,
                x, y, size: 30,
              })
              onBoardEvent?.('add_annotation', { x, y, type: annotationType })
              bump()
            }}
          />
        )}

        <Stage
          ref={stageRef as React.LegacyRef<Konva.Stage>}
          width={width * scale}
          height={height * scale}
          scaleX={scale}
          scaleY={scale}
          style={{ cursor }}
          onMouseMove={(e) => {
            if (activeTool === 'eraser') {
              const rel = getRelPos(e as Konva.KonvaEventObject<PointerEvent | MouseEvent>)
              if (rel) setEraserPos({ x: rel.x, y: rel.y })
            }
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onMouseLeave={() => { if (activeTool === 'eraser') setEraserPos(null) }}
        >
          <Layer listening={false}>
            <Rect
              name="background"
              x={0}
              y={0}
              width={width}
              height={height}
              fill={currentPage.pageBackgroundColor || (document.documentElement.getAttribute('data-theme') === 'dark' ? '#1e1e2e' : '#ffffff')}
            />
            {gridElement}
          </Layer>

          {/* Background image (homework checker) */}
          {bgImage && (
            <Layer listening={false}>
              <KonvaImage image={bgImage} x={0} y={0} width={width} height={height} opacity={0.85} />
            </Layer>
          )}

          {/* Notebook objects layer */}
          <Layer>
            {notebooks.map(nb => (
              <Group key={nb.id} x={nb.x} y={nb.y} draggable={canDrag} onDragEnd={e => {
                boardState.updateNotebookPosition(currentPageId, nb.id, e.target.x(), e.target.y())
                bump()
              }}
              onDblClick={() => {
                onBoardEvent?.('notebook_zoom', { id: nb.id, x: nb.x, y: nb.y, width: nb.width, height: nb.height })
              }}>
                {/* White paper background */}
                <Rect
                  width={nb.width} height={nb.height}
                  fill={isDark ? '#2a2a3e' : '#ffffff'}
                  stroke={isDark ? '#4a4a6a' : '#ccc'}
                  strokeWidth={1}
                  cornerRadius={4}
                  shadowColor="rgba(0,0,0,0.12)"
                  shadowBlur={12}
                  shadowOffsetY={4}
                />
                {/* Grid lines inside notebook */}
                {nb.background === 'grid' && (
                  <Shape
                    sceneFunc={(ctx) => {
                      ctx.strokeStyle = isDark ? '#3a3a5a' : '#e0e0ee'
                      ctx.lineWidth = 0.5
                      for (let x = 20; x < nb.width; x += 20) {
                        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, nb.height); ctx.stroke()
                      }
                      for (let y = 20; y < nb.height; y += 20) {
                        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(nb.width, y); ctx.stroke()
                      }
                    }}
                    listening={false}
                  />
                )}
                {/* Lined background */}
                {nb.background === 'lined' && (
                  <Shape
                    sceneFunc={(ctx) => {
                      ctx.strokeStyle = isDark ? '#3a3a5a' : '#c8d8f0'
                      ctx.lineWidth = 0.5
                      for (let y = 30; y < nb.height; y += 24) {
                        ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(nb.width - 20, y); ctx.stroke()
                      }
                      // Red margin line
                      ctx.strokeStyle = isDark ? '#5a3a3a' : '#f0c0c0'
                      ctx.lineWidth = 1
                      ctx.beginPath(); ctx.moveTo(50, 0); ctx.lineTo(50, nb.height); ctx.stroke()
                    }}
                    listening={false}
                  />
                )}
              </Group>
            ))}

            {/* Rulers */}
            {rulers.map(r => {
              const isRulerSelected = selectedId === r.id && activeTool === 'select'
              return (
              <Group key={r.id} x={r.x} y={r.y} rotation={r.rotation} draggable={canDrag} onDragEnd={e => {
                boardState.updateRulerPosition(currentPageId, r.id, e.target.x(), e.target.y())
                bump()
              }}
              onClick={() => { if (activeTool === 'select') setSelectedId(r.id) }}>
                {r.type === 'ruler' ? (
                  <>
                    <Rect width={r.width} height={35} fill="rgba(173,216,230,0.25)" stroke="#4a90d9" strokeWidth={1} cornerRadius={3} />
                    <Shape sceneFunc={(ctx) => {
                      ctx.fillStyle = '#4a90d9'
                      ctx.font = '8px sans-serif'
                      ctx.textAlign = 'center'
                      for (let i = 0; i <= r.width; i += 20) {
                        const h = i % 100 === 0 ? 12 : i % 60 === 0 ? 8 : 5
                        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.strokeStyle = '#4a90d9'; ctx.lineWidth = 0.5; ctx.stroke()
                        if (i % 100 === 0) ctx.fillText(String(i / 20), i, h + 10)
                      }
                    }} listening={false} />
                    {isRulerSelected && (
                      <Circle x={r.width + 15} y={17} radius={6} fill="#fff" stroke="#3b82f6" strokeWidth={1.5}
                        draggable hitStrokeWidth={12}
                        onMouseEnter={e => { e.target.getStage()!.container().style.cursor = 'grab' }}
                        onMouseLeave={e => { e.target.getStage()!.container().style.cursor = 'default' }}
                        onDragEnd={e => {
                          const dx = e.target.x() - (r.width + 15)
                          const dy = e.target.y() - 17
                          let angle = r.rotation + Math.atan2(dy, dx) * 180 / Math.PI
                          if (e.evt.shiftKey) angle = Math.round(angle / 45) * 45
                          boardState.updateRulerPosition(currentPageId, r.id, r.x, r.y, angle)
                          e.target.position({ x: r.width + 15, y: 17 })
                          bump()
                        }}
                      />
                    )}
                  </>
                ) : (
                  <>
                    <Shape sceneFunc={(ctx) => {
                      const rad = r.width
                      ctx.fillStyle = 'rgba(173,216,230,0.2)'
                      ctx.beginPath(); ctx.arc(0, 0, rad, Math.PI, 0); ctx.lineTo(-rad, 0); ctx.fill()
                      ctx.strokeStyle = '#4a90d9'; ctx.lineWidth = 1; ctx.stroke()
                      ctx.fillStyle = '#4a90d9'; ctx.font = '7px sans-serif'; ctx.textAlign = 'center'
                      for (let deg = 0; deg <= 180; deg += 10) {
                        const a = (Math.PI * deg) / 180
                        const inner = deg % 30 === 0 ? rad - 15 : rad - 8
                        const ox = -Math.cos(a) * rad, oy = -Math.sin(a) * rad
                        const ix = -Math.cos(a) * inner, iy = -Math.sin(a) * inner
                        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ix, iy); ctx.strokeStyle = '#4a90d9'; ctx.lineWidth = 0.5; ctx.stroke()
                        if (deg % 30 === 0) ctx.fillText(String(deg), -Math.cos(a) * (rad - 22), -Math.sin(a) * (rad - 22) + 3)
                      }
                    }} listening={false} />
                    {isRulerSelected && (
                      <Circle x={r.width + 10} y={0} radius={6} fill="#fff" stroke="#3b82f6" strokeWidth={1.5}
                        draggable hitStrokeWidth={12}
                        onMouseEnter={e => { e.target.getStage()!.container().style.cursor = 'grab' }}
                        onMouseLeave={e => { e.target.getStage()!.container().style.cursor = 'default' }}
                        onDragEnd={e => {
                          const dx = e.target.x()
                          const dy = e.target.y()
                          let angle = r.rotation + Math.atan2(dy, dx) * 180 / Math.PI
                          if (e.evt.shiftKey) angle = Math.round(angle / 45) * 45
                          boardState.updateRulerPosition(currentPageId, r.id, r.x, r.y, angle)
                          e.target.position({ x: r.width + 10, y: 0 })
                          bump()
                        }}
                      />
                    )}
                  </>
                )}
              </Group>
              )
            })}
          </Layer>

          <Layer>
            {strokes.map(s => (
              <Line
                key={s.id}
                name={`stroke-${s.id}`}
                points={s.points}
                stroke={s.color}
                strokeWidth={s.width}
                lineCap={s.isHighlighter ? 'butt' : 'round'}
                lineJoin="round"
                tension={0.5}
                opacity={s.isHighlighter ? 0.35 : 1}
                hitStrokeWidth={20}
              />
            ))}

            {texts.map(t => {
              const isSelected = selectedId === t.id
              const tW = t.text.length * t.fontSize * 0.6 + 8
              const tH = t.fontSize * 1.4 * (t.text.split('\n').length) + 8
              return (
                <React.Fragment key={t.id}>
                  {isSelected && (
                    <Rect
                      x={t.x - 4}
                      y={t.y - 4}
                      width={tW}
                      height={tH}
                      stroke="#3b82f6"
                      strokeWidth={1}
                      dash={[4, 3]}
                      listening={false}
                    />
                  )}
                  <KonvaText
                    name={`text-${t.id}`}
                    x={t.x}
                    y={t.y}
                    text={t.text}
                    fontSize={t.fontSize}
                    fill={t.color}
                    fontFamily={t.fontFamily || 'sans-serif'}
                    fontStyle={[t.fontWeight === 'bold' ? 'bold' : '', t.fontStyle === 'italic' ? 'italic' : ''].filter(Boolean).join(' ') || 'normal'}
                    textDecoration={t.textDecoration || ''}
                    width={600}
                    wrap="word"
                    draggable={canDrag && !t.locked}
                    onClick={() => {
                      if (activeTool === 'select') setSelectedId(t.id)
                    }}
                    onDblClick={() => {
                      if (activeTool === 'select') editTextInput(t)
                    }}
                    onDragMove={e => {
                      const snapped = computeSnapGuides(t.id, e.target.x(), e.target.y())
                      e.target.position(snapped)
                    }}
                    onDragEnd={e => {
                      clearSnapGuides()
                      boardState.updateTextPosition(currentPageId, t.id, e.target.x(), e.target.y())
                    }}
                  />
                  {isSelected && (
                    <Rect
                      x={t.x + tW - 12}
                      y={t.y + tH - 12}
                      width={8}
                      height={8}
                      fill="#ffffff"
                      stroke="#3b82f6"
                      strokeWidth={1.5}
                      draggable
                      hitStrokeWidth={10}
                      onMouseEnter={e => { e.target.getStage()!.container().style.cursor = 'nwse-resize' }}
                      onMouseLeave={e => { e.target.getStage()!.container().style.cursor = 'default' }}
                      onDragEnd={e => {
                        const nx = e.target.x() + 4
                        const ny = e.target.y() + 4
                        const dist = Math.hypot(nx - t.x, ny - t.y)
                        const newSize = Math.max(8, Math.round(dist / 2))
                        boardState.updateTextFontSize(currentPageId, t.id, newSize)
                        e.target.position({ x: t.x + tW - 12, y: t.y + tH - 12 })
                        bump()
                      }}
                    />
                  )}
                </React.Fragment>
              )
            })}

            {shapes.map(s => (
              <ShapeNode
                key={s.id}
                shape={s}
                draggable={canDrag}
                selected={selectedId === s.id}
                onDragEnd={(dx, dy) => {
                  boardState.updateShapePosition(currentPageId, s.id, dx, dy)
                  bump()
                }}
                onClick={() => {
                  if (activeTool === 'select') setSelectedId(s.id)
                }}
                onResize={(params) => {
                  boardState.updateShapeSize(currentPageId, s.id, params)
                  bump()
                }}
              />
            ))}

            {/* Graphs */}
            {graphs.map(g => {
              const points: number[] = []
              const steps = g.width
              for (let i = 0; i <= steps; i++) {
                const t = i / steps
                const xVal = g.xMin + t * (g.xMax - g.xMin)
                const yVal = evaluateExpression(g.expression, xVal)
                if (isNaN(yVal)) continue
                const px = g.x + (t * g.width)
                const py = g.y + g.height / 2 - (yVal / (g.yMax - g.yMin)) * g.height
                points.push(px, py)
              }
              return (
                <React.Fragment key={g.id}>
                  {/* Axes */}
                  {g.showAxes && (
                    <>
                      <Line points={[g.x, g.y + g.height / 2, g.x + g.width, g.y + g.height / 2]} stroke="#999" strokeWidth={0.5} listening={false} />
                      <Line points={[g.x + g.width * (-g.xMin / (g.xMax - g.xMin)), g.y, g.x + g.width * (-g.xMin / (g.xMax - g.xMin)), g.y + g.height]} stroke="#999" strokeWidth={0.5} listening={false} />
                    </>
                  )}
                  {points.length >= 4 && (
                    <Line points={points} stroke={g.color} strokeWidth={2} lineCap="round" lineJoin="round" listening={false} />
                  )}
                </React.Fragment>
              )
            })}

            {isDrawing.current && penPoints.current.length >= 2 && (
              <Line
                points={penPoints.current.slice()}
                stroke={penColor.current}
                strokeWidth={penWidth.current}
                opacity={penIsHighlighter.current ? 0.35 : 1}
                lineCap={penIsHighlighter.current ? 'butt' : 'round'}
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
            {/* Annotations */}
            {annotations.map(a => {
              const emoji = { check: '✓', cross: '✗', question: '?', star: '★', warning: '⚠' }[a.type]
              const fill = { check: '#22c55e', cross: '#ef4444', question: '#eab308', star: '#f59e0b', warning: '#f97316' }[a.type]
              return (
                <KonvaText
                  key={a.id}
                  name={`ann-${a.id}`}
                  x={a.x}
                  y={a.y}
                  text={emoji}
                  fontSize={a.size}
                  fill={fill}
                  draggable={canDrag}
                  onClick={() => { if (activeTool === 'select') setSelectedId(a.id) }}
                  onDragEnd={e => {
                    const ann = boardState.getPage(currentPageId)?.annotations.find(x => x.id === a.id)
                    if (ann) { ann.x = e.target.x(); ann.y = e.target.y() }
                  }}
                />
              )
            })}

            {/* Connectors */}
            {connectors.map(c => {
              // Find positions of connected objects
              const findPos = (id: string): { x: number; y: number } | null => {
                const t = texts.find(t => t.id === id); if (t) return { x: t.x + 30, y: t.y + 10 }
                const l = latexObjects.find(o => o.id === id); if (l) return { x: l.x + 30, y: l.y + 10 }
                const sn = stickyNotes.find(n => n.id === id); if (sn) return { x: sn.x + sn.width / 2, y: sn.y + sn.height / 2 }
                const a = annotations.find(a => a.id === id); if (a) return { x: a.x, y: a.y }
                for (const s of shapes) {
                  if (s.id !== id) continue
                  switch (s.shapeType) {
                    case 'circle': { const p = s.params as CircleParams; return { x: p.cx, y: p.cy } }
                    case 'rect': { const p = s.params as RectParams; return { x: p.x + p.w / 2, y: p.y + p.h / 2 } }
                    case 'line': case 'arrow': { const p = s.params as LineParams; return { x: (p.x1 + p.x2) / 2, y: (p.y1 + p.y2) / 2 } }
                  }
                }
                const fb = currentPage.flowchartBlocks.find(b => b.id === id); if (fb) return { x: fb.x + fb.width / 2, y: fb.y + fb.height / 2 }
                const nb = notebooks.find(n => n.id === id); if (nb) return { x: nb.x + nb.width / 2, y: nb.y + nb.height / 2 }
                const stk = stickers.find(s => s.id === id); if (stk) return { x: stk.x + stk.size / 2, y: stk.y + stk.size / 2 }
                const img = images.find(i => i.id === id); if (img) return { x: img.x + img.width / 2, y: img.y + img.height / 2 }
                const gif = gifs.find(g => g.id === id); if (gif) return { x: gif.x + gif.width / 2, y: gif.y + gif.height / 2 }
                return null
              }
              const from = findPos(c.fromId)
              const to = findPos(c.toId)
              if (!from || !to) return null
              const dash = c.style === 'dashed' ? [8, 4] : c.style === 'dotted' ? [2, 4] : undefined
              const pts = [from.x, from.y, to.x, to.y]
              const midX = (from.x + to.x) / 2
              const midY = (from.y + to.y) / 2
              return (
                <React.Fragment key={c.id}>
                  {c.arrowHead === false
                    ? <Line points={pts} stroke={c.color} strokeWidth={c.width} dash={dash} hitStrokeWidth={15}
                        onClick={() => { if (activeTool === 'select') setSelectedId(c.id) }}
                        onDblClick={() => {
                          if (activeTool !== 'select') return
                          const container = document.querySelector('[data-board-container]')
                          if (!container) return
                          const input = document.createElement('input')
                          input.type = 'text'
                          input.value = c.label || ''
                          input.placeholder = 'Подпись...'
                          input.style.cssText = `position:absolute;left:${midX * scale - 40}px;top:${midY * scale - 14}px;width:80px;font-size:12px;padding:2px 4px;border:2px solid #3b82f6;border-radius:4px;z-index:20;background:var(--bg-input,#fff);text-align:center;`
                          container.appendChild(input)
                          requestAnimationFrame(() => { input.focus(); input.select() })
                          const submit = () => { boardState.updateConnectorLabel(currentPageId, c.id, input.value.trim()); bump(); if (input.parentNode) input.remove() }
                          input.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') submit(); if (ev.key === 'Escape') input.remove() })
                          input.addEventListener('blur', submit)
                        }}
                      />
                    : <Arrow points={pts} stroke={c.color} strokeWidth={c.width} fill={c.color} pointerLength={8} pointerWidth={6} dash={dash} hitStrokeWidth={15}
                        onClick={() => { if (activeTool === 'select') setSelectedId(c.id) }}
                        onDblClick={() => {
                          if (activeTool !== 'select') return
                          const container = document.querySelector('[data-board-container]')
                          if (!container) return
                          const input = document.createElement('input')
                          input.type = 'text'
                          input.value = c.label || ''
                          input.placeholder = 'Подпись...'
                          input.style.cssText = `position:absolute;left:${midX * scale - 40}px;top:${midY * scale - 14}px;width:80px;font-size:12px;padding:2px 4px;border:2px solid #3b82f6;border-radius:4px;z-index:20;background:var(--bg-input,#fff);text-align:center;`
                          container.appendChild(input)
                          requestAnimationFrame(() => { input.focus(); input.select() })
                          const submit = () => { boardState.updateConnectorLabel(currentPageId, c.id, input.value.trim()); bump(); if (input.parentNode) input.remove() }
                          input.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') submit(); if (ev.key === 'Escape') input.remove() })
                          input.addEventListener('blur', submit)
                        }}
                      />
                  }
                  {c.label && (
                    <KonvaText
                      x={midX - 20}
                      y={midY - 8}
                      text={c.label}
                      fontSize={11}
                      fill={c.color}
                      padding={2}
                      listening={false}
                    />
                  )}
                </React.Fragment>
              )
            })}

            {/* Sticky Notes */}
            {stickyNotes.map(sn => (
              <Group key={sn.id} x={sn.x} y={sn.y} draggable={canDrag}
                onDragMove={e => { const s = computeSnapGuides(sn.id, e.target.x(), e.target.y()); e.target.position(s) }}
                onDragEnd={e => {
                  clearSnapGuides()
                  boardState.updateStickyNotePosition(currentPageId, sn.id, e.target.x(), e.target.y()); bump()
                }} onClick={() => { if (activeTool === 'select') setSelectedId(sn.id) }}
                onDblClick={() => {
                  const container = document.querySelector('[data-board-container]')
                  if (!container) return
                  container.querySelectorAll('.sticky-text-input').forEach(el => el.remove())
                  const ta = document.createElement('textarea')
                  ta.className = 'sticky-text-input'
                  ta.value = sn.text
                  ta.style.cssText = `
                    position:absolute;
                    left:${sn.x * scale}px;
                    top:${sn.y * scale}px;
                    width:${sn.width * scale}px;
                    height:${sn.height * scale}px;
                    font-size:${14 * scale}px;
                    color:#333;
                    background:${sn.color};
                    border:2px solid #3b82f6;
                    outline:none;
                    resize:none;
                    font-family:sans-serif;
                    line-height:1.4;
                    padding:${10 * scale}px;
                    z-index:20;
                    border-radius:8px;
                    box-shadow:0 2px 8px rgba(0,0,0,0.15);
                  `
                  container.appendChild(ta)
                  requestAnimationFrame(() => ta.focus())
                  let done = false
                  const submit = () => {
                    if (done) return; done = true
                    const value = ta.value.trim()
                    if (value) { boardState.updateStickyNoteText(currentPageId, sn.id, value); bump() }
                    if (ta.parentNode) ta.remove()
                  }
                  ta.addEventListener('keydown', e => {
                    e.stopPropagation()
                    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit() }
                    if (e.key === 'Escape') { done = true; ta.remove() }
                  })
                  ta.addEventListener('blur', () => { if (!done) submit() })
                }}
                onContextMenu={(e) => {
                  e.evt.preventDefault()
                  const container = document.querySelector('[data-board-container]')
                  if (!container) return
                  container.querySelectorAll('.sticky-color-picker').forEach(el => el.remove())
                  const inp = document.createElement('input')
                  inp.type = 'color'
                  inp.className = 'sticky-color-picker'
                  inp.value = sn.color
                  inp.style.cssText = `
                    position:absolute;
                    left:${(sn.x + sn.width) * scale + 4}px;
                    top:${sn.y * scale}px;
                    z-index:20;
                    width:36px;height:36px;border:none;padding:0;cursor:pointer;
                  `
                  container.appendChild(inp)
                  inp.addEventListener('input', () => {
                    boardState.updateStickyNoteColor(currentPageId, sn.id, inp.value); bump()
                  })
                  inp.addEventListener('change', () => { setTimeout(() => { if (inp.parentNode) inp.remove() }, 100) })
                  inp.addEventListener('blur', () => { setTimeout(() => { if (inp.parentNode) inp.remove() }, 200) })
                  requestAnimationFrame(() => inp.click())
                }}>
                <Rect width={sn.width} height={sn.height} fill={sn.color} cornerRadius={8}
                  shadowColor="rgba(0,0,0,0.15)" shadowBlur={8} shadowOffsetY={3}
                  stroke={selectedId === sn.id ? '#3b82f6' : 'transparent'} strokeWidth={2} />
                <KonvaText text={sn.text} x={10} y={10} width={sn.width - 20} height={sn.height - 20}
                  fontSize={14} fontFamily="sans-serif" fill="#333" wrap="word" listening={false} />
              </Group>
            ))}

            {/* Stickers */}
            {stickers.map(s => (
              <KonvaText
                key={s.id}
                name={`stk-${s.id}`}
                x={s.x}
                y={s.y}
                text={s.emoji}
                fontSize={s.size}
                draggable={canDrag}
                onClick={() => { if (activeTool === 'select') setSelectedId(s.id) }}
                onDragEnd={e => {
                  const stk = boardState.getPage(currentPageId)?.stickers.find(x => x.id === s.id)
                  if (stk) { stk.x = e.target.x(); stk.y = e.target.y() }
                }}
              />
            ))}

            {/* Selection box */}
            {selBox && selBox.w > 2 && selBox.h > 2 && (
              <Rect
                x={selBox.x} y={selBox.y} width={selBox.w} height={selBox.h}
                stroke="#3b82f6" strokeWidth={1} dash={[4, 4]}
                fill="rgba(59,130,246,0.05)" listening={false}
              />
            )}

            {/* Selected objects bounding box + corner handles */}
            {selectedIds.length > 0 && currentPage && (() => {
              let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
              const expand = (x: number, y: number, w = 0, h = 0) => {
                minX = Math.min(minX, x); minY = Math.min(minY, y)
                maxX = Math.max(maxX, x + w); maxY = Math.max(maxY, y + h)
              }
              for (const id of selectedIds) {
                for (const s of currentPage.strokes) if (s.id === id) { for (let i = 0; i < s.points.length; i += 2) expand(s.points[i], s.points[i + 1]) }
                for (const t of currentPage.texts) if (t.id === id) expand(t.x, t.y, 100, 30)
                for (const l of currentPage.latexObjects) if (l.id === id) expand(l.x, l.y, 80, 30)
                for (const a of currentPage.annotations) if (a.id === id) expand(a.x, a.y, 30, 30)
                for (const sh of currentPage.shapes) if (sh.id === id) {
                  const p = sh.params as unknown as Record<string, number>
                  if ('x1' in p && 'y1' in p && 'x2' in p && 'y2' in p) {
                    expand(Math.min(p.x1, p.x2), Math.min(p.y1, p.y2), Math.abs(p.x2 - p.x1), Math.abs(p.y2 - p.y1))
                  } else if ('cx' in p && 'cy' in p && 'radius' in p) {
                    expand(p.cx - p.radius, p.cy - p.radius, p.radius * 2, p.radius * 2)
                  }
                }
                for (const img of currentPage.images) if (img.id === id) expand(img.x, img.y, img.width, img.height)
                for (const sn of currentPage.stickyNotes ?? []) if (sn.id === id) expand(sn.x, sn.y, 180, 120)
              }
              if (minX === Infinity) return null
              const pad = 4
              const bx = minX - pad, by = minY - pad, bw = maxX - minX + pad * 2, bh = maxY - minY + pad * 2
              return (
                <Group listening={false}>
                  <Rect x={bx} y={by} width={bw} height={bh} stroke="#3b82f6" strokeWidth={1.5} dash={[6, 3]} fill="transparent" />
                  {([[0, 0], [1, 0], [0, 1], [1, 1]] as const).map(([cx, cy], i) => (
                    <Circle key={i} x={bx + cx * bw} y={by + cy * bh} radius={5} fill="white" stroke="#3b82f6" strokeWidth={1.5} />
                  ))}
                </Group>
              )
            })()}

            {/* Eraser cursor */}
            {activeTool === 'eraser' && eraserPos && (
              <Circle
                x={eraserPos.x}
                y={eraserPos.y}
                radius={eraserSize / 2}
                stroke="#888"
                strokeWidth={1}
                opacity={0.6}
                listening={false}
              />
            )}

            {/* Snap alignment guides */}
            {snapGuides.map((g, i) => (
              <Line
                key={`snap-${i}`}
                points={[g.x1, g.y1, g.x2, g.y2]}
                stroke="#ff4444"
                strokeWidth={1}
                dash={[4, 4]}
                opacity={0.7}
                listening={false}
              />
            ))}

            {/* Pointer trail */}
            {pointerTrail && pointerTrail.length >= 4 && (
              <Line
                points={pointerTrail}
                stroke="red"
                strokeWidth={3}
                opacity={0.4}
                lineCap="round"
                lineJoin="round"
                listening={false}
              />
            )}
            {pointerTrail && pointerTrail.length >= 2 && (
              <Circle
                x={pointerTrail[pointerTrail.length - 2]}
                y={pointerTrail[pointerTrail.length - 1]}
                radius={6}
                fill="red"
                listening={false}
              />
            )}

            {/* Remote cursors */}
            {remoteCursors?.map((c, i) => (
              <React.Fragment key={i}>
                <Circle x={c.x} y={c.y} radius={5} fill="rgba(59,130,246,0.5)" listening={false} />
                <KonvaText x={c.x + 8} y={c.y - 6} text={c.name || c.role} fontSize={10} fill="#3b82f6" listening={false} />
              </React.Fragment>
            ))}

            {/* Teacher cursor indicator */}
            {teacherCursor && (
              <Circle
                x={teacherCursor.x}
                y={teacherCursor.y}
                radius={8}
                fill="rgba(255,0,0,0.15)"
                stroke="rgba(255,0,0,0.3)"
                strokeWidth={1}
                listening={false}
              />
            )}
          </Layer>
        </Stage>

        {/* LaTeX objects rendered as HTML overlays (KaTeX) */}
        {latexObjects.map(obj => (
          <DraggableLatex
            key={obj.id}
            obj={obj}
            scale={scale}
            canDrag={canDrag}
            selected={selectedId === obj.id}
            onSelect={() => { if (activeTool === 'select') setSelectedId(obj.id) }}
            onDrop={(x, y) => {
              boardState.updateLatexPosition(currentPageId, obj.id, x, y)
              bump()
            }}
            onScaleChange={(s) => {
              boardState.updateLatexScale(currentPageId, obj.id, s)
              bump()
            }}
          />
        ))}

        {/* Images as draggable HTML overlays */}
        {images.map(img => (
          <DraggableImage
            key={img.id}
            img={img}
            scale={scale}
            canDrag={canDrag}
            selected={selectedId === img.id}
            onSelect={() => { if (activeTool === 'select') setSelectedId(img.id) }}
            onDrop={(x, y) => {
              boardState.updateImagePosition(currentPageId, img.id, x, y)
              bump()
            }}
            onResize={(w, h) => {
              boardState.updateImageSize(currentPageId, img.id, w, h)
              bump()
            }}
          />
        ))}

        {/* GIFs (Manim) as draggable HTML overlays */}
        {gifs.map(g => (
          <DraggableImage
            key={g.id}
            img={{ id: g.id, dataUrl: g.gifUrl, x: g.x, y: g.y, width: g.width, height: g.height }}
            scale={scale}
            canDrag={canDrag}
            selected={selectedId === g.id}
            onSelect={() => { if (activeTool === 'select') setSelectedId(g.id) }}
            onDrop={(x, y) => {
              boardState.updateGifPosition(currentPageId, g.id, x, y)
              bump()
            }}
          />
        ))}
      </div>

      {/* Quick actions bar for selected objects */}
      {selectedBBox && (
        <QuickActionsBar
          selectedIds={selectedIds}
          boardState={boardState}
          currentPageId={currentPageId}
          bbox={selectedBBox}
          scale={scale}
          boardOffset={{ left: document.querySelector('[data-board-container]')?.getBoundingClientRect()?.left ?? 0, top: document.querySelector('[data-board-container]')?.getBoundingClientRect()?.top ?? 0 }}
        />
      )}

      {/* Graph modal */}
      {graphPos && (
        <GraphModal
          onInsert={(expression, color) => {
            const gw = 300
            const gh = 200
            const graphObj = {
              id: crypto.randomUUID(),
              expression,
              xMin: -5, xMax: 5,
              yMin: -5, yMax: 5,
              x: graphPos.x, y: graphPos.y,
              width: gw, height: gh,
              color,
              showAxes: true, showGrid: true,
            }
            boardState.addGraph(currentPageId, graphObj)
            bump()
            setGraphPos(null)
            onToolChange('select')
          }}
          onCancel={() => setGraphPos(null)}
        />
      )}

      {/* LaTeX modal — outside container */}
      {latexPos && (
        <LatexModal
          onInsert={latex => {
            const latexObj = {
              id: crypto.randomUUID(),
              latex,
              x: latexPos.x,
              y: latexPos.y,
            }
            boardState.addLatex(currentPageId, latexObj)
            onBoardEvent?.('add_latex', latexObj)
            replayRecorder?.record('latex_add', latexObj)
            bump()
            setLatexPos(null)
            onToolChange('select')
          }}
          onCancel={() => setLatexPos(null)}
        />
      )}
    </>
  )
}
