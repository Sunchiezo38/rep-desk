import type { BoardState } from './BoardState'

/**
 * Find the first free vertical area on the current page.
 * Returns the Y position of the free area, or null if page is mostly empty.
 */
export function findFreeSpace(
  boardState: BoardState,
  pageId: string,
  _pageWidth: number,
  pageHeight: number,
  cellHeight = 200,
): number | null {
  const page = boardState.getPage(pageId)
  if (!page) return null

  // Collect all occupied Y ranges
  const occupied = new Set<number>()

  for (const s of page.strokes) {
    const ys = []
    for (let i = 1; i < s.points.length; i += 2) ys.push(s.points[i])
    if (ys.length > 0) {
      const minY = Math.min(...ys)
      const maxY = Math.max(...ys)
      for (let cell = Math.floor(minY / cellHeight); cell <= Math.floor(maxY / cellHeight); cell++) {
        occupied.add(cell)
      }
    }
  }

  for (const t of page.texts) {
    occupied.add(Math.floor(t.y / cellHeight))
  }

  for (const l of page.latexObjects) {
    occupied.add(Math.floor(l.y / cellHeight))
  }

  // Find first free cell
  const totalCells = Math.floor(pageHeight / cellHeight)
  for (let cell = 0; cell < totalCells; cell++) {
    if (!occupied.has(cell)) {
      return cell * cellHeight + 20
    }
  }

  return pageHeight - cellHeight
}

/**
 * Auto-arrange objects: sort by Y and spread evenly.
 */
export function autoArrange(boardState: BoardState, pageId: string): void {
  const page = boardState.getPage(pageId)
  if (!page) return

  // Sort texts by Y
  const sorted = [...page.texts].sort((a, b) => a.y - b.y)
  let y = 40
  for (const t of sorted) {
    const obj = page.texts.find(x => x.id === t.id)
    if (obj) { obj.y = y; y += obj.fontSize * 2 + 20 }
  }

  // Sort latex by Y
  const sortedLatex = [...page.latexObjects].sort((a, b) => a.y - b.y)
  for (const l of sortedLatex) {
    const obj = page.latexObjects.find(x => x.id === l.id)
    if (obj) { obj.y = y; y += 50 }
  }
}
