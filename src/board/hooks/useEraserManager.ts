import { useCallback, useEffect, useRef, useState } from 'react'
import type Konva from 'konva'
import type { BoardState } from '../BoardState'

export function getEraserHitNames(
  stage: Konva.Stage,
  x: number,
  y: number,
  radius: number,
  scale: number,
): string[] {
  const samples = [
    { x: x * scale, y: y * scale },
    { x: (x - radius) * scale, y: y * scale },
    { x: (x + radius) * scale, y: y * scale },
    { x: x * scale, y: (y - radius) * scale },
    { x: x * scale, y: (y + radius) * scale },
  ]

  const hits = new Set<string>()
  for (const point of samples) {
    const hit = stage.getIntersection(point)
    const name = hit?.name?.()
    if (name?.startsWith('stroke-') || name?.startsWith('text-') || name?.startsWith('ann-') || name?.startsWith('stk-')) {
      hits.add(name)
    }
  }

  return Array.from(hits)
}

export function applyEraserHits(
  hitNames: string[],
  boardState: BoardState,
  currentPageId: string,
): boolean {
  if (hitNames.length === 0) return false

  for (const name of hitNames) {
    if (name.startsWith('stroke-')) boardState.removeStroke(currentPageId, name.slice(7))
    else if (name.startsWith('text-')) boardState.removeText(currentPageId, name.slice(5))
    else if (name.startsWith('ann-')) boardState.removeAnnotation(currentPageId, name.slice(4))
    else if (name.startsWith('stk-')) boardState.removeSticker(currentPageId, name.slice(4))
  }

  return true
}

export function useEraserManager({
  activeTool,
  boardState,
  currentPageId,
  eraserSize,
  scale,
  bump,
  getRelativePosition,
}: {
  activeTool: string
  boardState: BoardState
  currentPageId: string
  eraserSize: number
  scale: number
  bump: () => void
  getRelativePosition: (e: Konva.KonvaEventObject<PointerEvent | MouseEvent>) => { x: number; y: number } | null
}) {
  const [eraserPos, setEraserPos] = useState<{ x: number; y: number } | null>(null)
  const isErasingRef = useRef(false)

  useEffect(() => {
    if (activeTool !== 'eraser') {
      setEraserPos(null)
      isErasingRef.current = false
    }
  }, [activeTool])

  const onMouseMove = useCallback((e: Konva.KonvaEventObject<PointerEvent | MouseEvent>) => {
    if (activeTool !== 'eraser') return
    const rel = getRelativePosition(e)
    if (rel) setEraserPos({ x: rel.x, y: rel.y })
  }, [activeTool, getRelativePosition])

  const onMouseLeave = useCallback(() => {
    setEraserPos(null)
  }, [])

  const startErasing = useCallback(() => {
    isErasingRef.current = true
  }, [])

  const stopErasing = useCallback(() => {
    isErasingRef.current = false
  }, [])

  const eraseAtPos = useCallback((e: Konva.KonvaEventObject<PointerEvent>) => {
    const stage = e.target.getStage()
    if (!stage) return false

    const rel = getRelativePosition(e)
    if (!rel) return false

    setEraserPos({ x: rel.x, y: rel.y })
    const hitNames = getEraserHitNames(stage, rel.x, rel.y, eraserSize / 2, scale)
    const removed = applyEraserHits(hitNames, boardState, currentPageId)
    if (removed) bump()
    return removed
  }, [boardState, bump, currentPageId, eraserSize, getRelativePosition, scale])

  return {
    eraserPos,
    isErasingRef,
    onMouseMove,
    onMouseLeave,
    startErasing,
    stopErasing,
    eraseAtPos,
  }
}
