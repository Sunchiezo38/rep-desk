import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { BoardState } from '../BoardState'
import type { Page } from '../types'

export interface SelectionBox {
  x: number
  y: number
  w: number
  h: number
}

export interface SelectedBBox {
  x: number
  y: number
  w: number
  h: number
}

export function computeSelectedBBox(page: Page | undefined, selectedIds: string[]): SelectedBBox | null {
  if (!page || selectedIds.length === 0) return null

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  const expand = (x: number, y: number) => {
    minX = Math.min(minX, x)
    minY = Math.min(minY, y)
    maxX = Math.max(maxX, x)
    maxY = Math.max(maxY, y)
  }

  for (const id of selectedIds) {
    for (const stroke of page.strokes) {
      if (stroke.id !== id || stroke.points.length < 2) continue
      for (let i = 0; i < stroke.points.length; i += 2) expand(stroke.points[i], stroke.points[i + 1])
    }
    for (const text of page.texts) if (text.id === id) expand(text.x, text.y)
    for (const latex of page.latexObjects) if (latex.id === id) expand(latex.x, latex.y)
    for (const annotation of page.annotations) if (annotation.id === id) expand(annotation.x, annotation.y)
  }

  if (minX === Infinity) return null
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY }
}

export function getSelectedIdsInBox(page: Page | undefined, box: SelectionBox): string[] {
  if (!page || box.w <= 5 || box.h <= 5) return []

  const ids: string[] = []
  const inBox = (x: number, y: number) => x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h

  for (const stroke of page.strokes) {
    if (stroke.points.length >= 2 && inBox(stroke.points[0], stroke.points[1])) ids.push(stroke.id)
  }
  for (const text of page.texts) if (inBox(text.x, text.y)) ids.push(text.id)
  for (const latex of page.latexObjects) if (inBox(latex.x, latex.y)) ids.push(latex.id)
  for (const annotation of page.annotations) if (inBox(annotation.x, annotation.y)) ids.push(annotation.id)
  for (const shape of page.shapes) {
    const params = shape.params as unknown as Record<string, number>
    if ('x' in params && 'y' in params && inBox(params.x, params.y)) ids.push(shape.id)
    else if ('cx' in params && 'cy' in params && inBox(params.cx, params.cy)) ids.push(shape.id)
    else if ('x1' in params && 'y1' in params && inBox(params.x1, params.y1)) ids.push(shape.id)
  }
  for (const image of page.images ?? []) if (inBox(image.x, image.y)) ids.push(image.id)
  for (const sticker of page.stickers ?? []) if (inBox(sticker.x, sticker.y)) ids.push(sticker.id)

  return ids
}

export function moveSelectedObjects(
  page: Page | undefined,
  selectedIds: string[],
  dx: number,
  dy: number,
  boardState: BoardState,
  pageId: string,
): boolean {
  if (!page || selectedIds.length === 0 || (dx === 0 && dy === 0)) return false

  for (const id of selectedIds) {
    const stroke = page.strokes.find(s => s.id === id)
    if (stroke) {
      for (let pi = 0; pi < stroke.points.length; pi += 2) {
        stroke.points[pi] += dx
        stroke.points[pi + 1] += dy
      }
    }

    const text = page.texts.find(t => t.id === id)
    if (text) boardState.updateTextPosition(pageId, id, text.x + dx, text.y + dy)

    const latex = page.latexObjects.find(l => l.id === id)
    if (latex) boardState.updateLatexPosition(pageId, id, latex.x + dx, latex.y + dy)

    const annotation = page.annotations.find(a => a.id === id)
    if (annotation) {
      annotation.x += dx
      annotation.y += dy
    }

    if (page.shapes.some(shape => shape.id === id)) boardState.updateShapePosition(pageId, id, dx, dy)

    const image = page.images.find(img => img.id === id)
    if (image) boardState.updateImagePosition(pageId, id, image.x + dx, image.y + dy)

    const stickyNote = (page.stickyNotes ?? []).find(note => note.id === id)
    if (stickyNote) boardState.updateStickyNotePosition(pageId, id, stickyNote.x + dx, stickyNote.y + dy)

    const sticker = (page.stickers ?? []).find(item => item.id === id)
    if (sticker) {
      sticker.x += dx
      sticker.y += dy
    }

    const gif = (page.gifs ?? []).find(item => item.id === id)
    if (gif) boardState.updateGifPosition(pageId, id, gif.x + dx, gif.y + dy)
  }

  return true
}

export function useSelectionManager({
  activeTool,
  boardState,
  currentPage,
  currentPageId,
}: {
  activeTool: string
  boardState: BoardState
  currentPage: Page | undefined
  currentPageId: string
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [selectionBox, setSelectionBox] = useState<SelectionBox | null>(null)
  const isSelectingRef = useRef(false)
  const isDraggingSelectedRef = useRef(false)
  const selectionStartRef = useRef({ x: 0, y: 0 })
  const dragStartPosRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    if (activeTool !== 'select') {
      setSelectedId(null)
      setSelectedIds([])
      setSelectionBox(null)
      isSelectingRef.current = false
      isDraggingSelectedRef.current = false
    }
  }, [activeTool])

  useEffect(() => {
    setSelectedId(null)
    setSelectedIds([])
    setSelectionBox(null)
    isSelectingRef.current = false
    isDraggingSelectedRef.current = false
  }, [currentPageId])

  const deselectAll = useCallback(() => {
    setSelectedId(null)
    setSelectedIds([])
    setSelectionBox(null)
    isSelectingRef.current = false
    isDraggingSelectedRef.current = false
  }, [])

  const selectObject = useCallback((id: string) => {
    setSelectedId(id)
    setSelectedIds([id])
  }, [])

  const beginSelectedDrag = useCallback((id: string, pos: { x: number; y: number }) => {
    if (!selectedIds.includes(id)) {
      setSelectedId(id)
      setSelectedIds([id])
    }
    isDraggingSelectedRef.current = true
    dragStartPosRef.current = pos
  }, [selectedIds])

  const dragSelected = useCallback((pos: { x: number; y: number }) => {
    const activeSelection = selectedIds.length > 0 ? selectedIds : selectedId ? [selectedId] : []
    if (!isDraggingSelectedRef.current || activeSelection.length === 0) return false

    const dx = pos.x - dragStartPosRef.current.x
    const dy = pos.y - dragStartPosRef.current.y
    const moved = moveSelectedObjects(currentPage, activeSelection, dx, dy, boardState, currentPageId)
    if (moved) dragStartPosRef.current = pos
    return moved
  }, [boardState, currentPage, currentPageId, selectedId, selectedIds])

  const stopDraggingSelected = useCallback(() => {
    isDraggingSelectedRef.current = false
  }, [])

  const startSelectionBox = useCallback((pos: { x: number; y: number }) => {
    setSelectedId(null)
    setSelectedIds([])
    isSelectingRef.current = true
    selectionStartRef.current = pos
    setSelectionBox({ x: pos.x, y: pos.y, w: 0, h: 0 })
  }, [])

  const updateSelectionBox = useCallback((pos: { x: number; y: number }) => {
    if (!isSelectingRef.current) return false

    const sx = Math.min(selectionStartRef.current.x, pos.x)
    const sy = Math.min(selectionStartRef.current.y, pos.y)
    const sw = Math.abs(pos.x - selectionStartRef.current.x)
    const sh = Math.abs(pos.y - selectionStartRef.current.y)
    setSelectionBox({ x: sx, y: sy, w: sw, h: sh })
    return true
  }, [])

  const finishSelectionBox = useCallback(() => {
    const box = selectionBox
    isSelectingRef.current = false
    if (!box) return []

    const ids = getSelectedIdsInBox(currentPage, box)
    setSelectedIds(ids)
    setSelectedId(ids.length === 1 ? ids[0] : null)
    setSelectionBox(null)
    return ids
  }, [currentPage, selectionBox])

  const selectedBBox = useMemo(
    () => computeSelectedBBox(currentPage, selectedIds),
    [currentPage, selectedIds],
  )

  const getSelectedBBox = useCallback(() => selectedBBox, [selectedBBox])

  return {
    selectedId,
    selectedIds,
    selectionBox,
    isSelectingRef,
    isDraggingSelectedRef,
    selectObject,
    setSelectedId,
    setSelectedIds,
    deselectAll,
    startSelectionBox,
    updateSelectionBox,
    finishSelectionBox,
    beginSelectedDrag,
    dragSelected,
    stopDraggingSelected,
    getSelectedBBox,
    selectedBBox,
  }
}
