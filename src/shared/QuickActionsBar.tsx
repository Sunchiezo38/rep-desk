import type { BoardState } from '../board/BoardState'
import type { Page } from '../board/types'

interface QuickActionsBarProps {
  selectedIds: string[]
  boardState: BoardState
  currentPageId: string
  bbox: { x: number; y: number; w: number; h: number } | null
  scale: number
  boardOffset: { left: number; top: number }
  onDeselect: () => void
  onBump: () => void
}

function findObjectById(page: Page, id: string): { type: string; obj: Record<string, unknown> } | null {
  for (const s of page.strokes) if (s.id === id) return { type: 'stroke', obj: s as unknown as Record<string, unknown> }
  for (const t of page.texts) if (t.id === id) return { type: 'text', obj: t as unknown as Record<string, unknown> }
  for (const l of page.latexObjects) if (l.id === id) return { type: 'latex', obj: l as unknown as Record<string, unknown> }
  for (const s of page.shapes) if (s.id === id) return { type: 'shape', obj: s as unknown as Record<string, unknown> }
  for (const i of page.images) if (i.id === id) return { type: 'image', obj: i as unknown as Record<string, unknown> }
  for (const a of page.annotations) if (a.id === id) return { type: 'annotation', obj: a as unknown as Record<string, unknown> }
  for (const s of page.stickers) if (s.id === id) return { type: 'sticker', obj: s as unknown as Record<string, unknown> }
  for (const sn of page.stickyNotes) if (sn.id === id) return { type: 'stickyNote', obj: sn as unknown as Record<string, unknown> }
  return null
}

export function QuickActionsBar({
  selectedIds,
  boardState,
  currentPageId,
  bbox,
  scale,
  boardOffset,
}: QuickActionsBarProps) {
  if (selectedIds.length === 0 || !bbox) return null

  const page = boardState.getPage(currentPageId)
  if (!page) return null

  const barX = bbox.x * scale + boardOffset.left
  const barY = bbox.y * scale + boardOffset.top - 44

  const handleCopy = () => {
    const data = selectedIds.map(id => findObjectById(page, id)).filter(Boolean)
    try {
      localStorage.setItem('clipboard_objects', JSON.stringify(data))
    } catch { /* ignore */ }
  }

  return (
    <div
      className="pointer-events-auto fixed z-[150] flex items-center rounded-full border bg-white px-3 py-1 shadow-md"
      style={{
        left: Math.max(8, barX),
        top: Math.max(8, barY),
        borderColor: '#e2e8f0',
      }}
    >
      <button
        className="flex items-center gap-1 rounded-full px-2 py-1 text-xs text-gray-700 transition-colors hover:bg-blue-50"
        onClick={handleCopy}
        title="Копировать"
      >
        <span>📋</span>
        <span>Копировать</span>
      </button>
    </div>
  )
}
