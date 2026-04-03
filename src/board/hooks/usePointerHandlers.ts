import { useCallback } from 'react'
import type Konva from 'konva'
import type { BoardState } from '../BoardState'
import type { Tool } from '../types'

function resolveHitObjectId(target: Konva.Node): string | null {
  let node: Konva.Node | null = target
  while (node && node !== target.getStage()) {
    const name = node.name?.() ?? ''
    if (name && name !== 'background') {
      const dash = name.indexOf('-')
      return dash > 0 ? name.slice(dash + 1) : null
    }
    if (node.draggable?.()) {
      return (node.attrs?.id as string) ?? null
    }
    node = node.parent
  }
  return null
}

export function usePointerHandlers({
  activeTool,
  activeColor,
  activeWidth,
  activeLineDash,
  isSpaceHeld,
  currentPage,
  boardState,
  currentPageId,
  bump,
  onCursorMove,
  getPos,
  getRelativePosition,
  selection,
  eraser,
  pen,
  shape,
}: {
  activeTool: Tool
  activeColor: string
  activeWidth: number
  activeLineDash?: number[]
  isSpaceHeld: boolean
  currentPage: ReturnType<BoardState['getPage']>
  boardState: BoardState
  currentPageId: string
  bump: () => void
  onCursorMove?: (x: number, y: number) => void
  getPos: (e: Konva.KonvaEventObject<PointerEvent>) => { x: number; y: number } | null
  getRelativePosition: (e: Konva.KonvaEventObject<PointerEvent | MouseEvent>) => { x: number; y: number } | null
  selection: {
    selectedIds: string[]
    beginSelectedDrag: (id: string, pos: { x: number; y: number }) => void
    startSelectionBox: (pos: { x: number; y: number }) => void
    updateSelectionBox: (pos: { x: number; y: number }) => boolean
    finishSelectionBox: () => string[]
    dragSelected: (pos: { x: number; y: number }) => boolean
    stopDraggingSelected: () => void
  }
  eraser: {
    isErasingRef: React.MutableRefObject<boolean>
    onMouseMove: (e: Konva.KonvaEventObject<PointerEvent | MouseEvent>) => void
    startErasing: () => void
    stopErasing: () => void
    eraseAtPos: (e: Konva.KonvaEventObject<PointerEvent>) => boolean
  }
  pen: {
    isDrawingRef: React.MutableRefObject<boolean>
    pointsRef: React.MutableRefObject<number[]>
    colorRef: React.MutableRefObject<string>
    widthRef: React.MutableRefObject<number>
    isHighlighterRef: React.MutableRefObject<boolean>
    finish: () => void
  }
  shape: {
    isDrawingRef: React.MutableRefObject<boolean>
    startRef: React.MutableRefObject<{ x: number; y: number }>
    endRef: React.MutableRefObject<{ x: number; y: number }>
    toolRef: React.MutableRefObject<Tool>
    colorRef: React.MutableRefObject<string>
    widthRef: React.MutableRefObject<number>
    lineDashRef: React.MutableRefObject<number[]>
    finish: () => void
  }
}) {
  const onPointerDown = useCallback((e: Konva.KonvaEventObject<PointerEvent>) => {
    if (e.evt.button !== 0 || isSpaceHeld) return
    const pos = getPos(e)
    if (!pos) return

    if (activeTool !== 'select') {
      selection.stopDraggingSelected()
    }

    switch (activeTool) {
      case 'select': {
        const hitId = resolveHitObjectId(e.target)
        if (hitId) selection.beginSelectedDrag(hitId, pos)
        else selection.startSelectionBox(pos)
        break
      }
      case 'pen':
      case 'highlighter':
        pen.isDrawingRef.current = true
        pen.colorRef.current = activeColor
        pen.widthRef.current = activeTool === 'highlighter' ? activeWidth * 4 : activeWidth
        pen.isHighlighterRef.current = activeTool === 'highlighter'
        pen.pointsRef.current = [pos.x, pos.y]
        bump()
        break
      case 'eraser':
        eraser.startErasing()
        eraser.eraseAtPos(e)
        break
      case 'line':
      case 'arrow':
      case 'circle':
      case 'rect':
        shape.isDrawingRef.current = true
        shape.toolRef.current = activeTool
        shape.colorRef.current = activeColor
        shape.widthRef.current = activeWidth
        shape.lineDashRef.current = activeLineDash ?? []
        shape.startRef.current = { x: pos.x, y: pos.y }
        shape.endRef.current = { x: pos.x, y: pos.y }
        bump()
        break
    }
  }, [activeColor, activeLineDash, activeTool, activeWidth, bump, eraser, getPos, isSpaceHeld, pen, selection, shape])

  const onPointerMove = useCallback((e: Konva.KonvaEventObject<PointerEvent>) => {
    eraser.onMouseMove(e)

    if (eraser.isErasingRef.current) {
      eraser.eraseAtPos(e)
      return
    }

    const pos = getPos(e)
    if (!pos) return

    onCursorMove?.(pos.x, pos.y)

    if (selection.dragSelected(pos)) {
      bump()
      return
    }

    if (selection.updateSelectionBox(pos)) return

    if (pen.isDrawingRef.current) {
      pen.pointsRef.current.push(pos.x, pos.y)
      bump()
      return
    }

    if (!shape.isDrawingRef.current) return

    let endPos = { x: pos.x, y: pos.y }
    if (e.evt.shiftKey) {
      const start = shape.startRef.current
      const dx = pos.x - start.x
      const dy = pos.y - start.y
      if (shape.toolRef.current === 'line' || shape.toolRef.current === 'arrow') {
        const angle = Math.atan2(dy, dx)
        const snap = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4)
        const distance = Math.hypot(dx, dy)
        endPos = {
          x: start.x + distance * Math.cos(snap),
          y: start.y + distance * Math.sin(snap),
        }
      } else if (shape.toolRef.current === 'rect') {
        const side = Math.max(Math.abs(dx), Math.abs(dy))
        endPos = {
          x: start.x + side * Math.sign(dx || 1),
          y: start.y + side * Math.sign(dy || 1),
        }
      }
    }

    shape.endRef.current = endPos
    bump()
  }, [bump, eraser, getPos, onCursorMove, pen, selection, shape])

  const onPointerUp = useCallback(() => {
    selection.stopDraggingSelected()
    eraser.stopErasing()

    const selectionIds = selection.finishSelectionBox()
    if (selectionIds.length > 0) return

    if (pen.isDrawingRef.current) pen.finish()
    else if (shape.isDrawingRef.current) shape.finish()
  }, [eraser, pen, selection, shape])

  const cancelPointerInteractions = useCallback(() => {
    eraser.stopErasing()
    selection.stopDraggingSelected()
    selection.finishSelectionBox()
    if (pen.isDrawingRef.current) pen.finish()
    else if (shape.isDrawingRef.current) shape.finish()
  }, [eraser, pen, selection, shape])

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    cancelPointerInteractions,
    getRelativePosition,
    boardState,
    currentPage,
    currentPageId,
  }
}
