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
  onDeselect,
  onBump,
}: QuickActionsBarProps) {
  if (selectedIds.length === 0 || !bbox) return null

  const page = boardState.getPage(currentPageId)
  if (!page) return null

  const barX = bbox.x * scale + boardOffset.left
  const barY = bbox.y * scale + boardOffset.top - 44

  const handleDelete = () => {
    for (const id of selectedIds) {
      boardState.removeStroke(currentPageId, id)
      boardState.removeText(currentPageId, id)
      boardState.removeLatex(currentPageId, id)
      boardState.removeShape(currentPageId, id)
      boardState.removeImage(currentPageId, id)
      boardState.removeAnnotation(currentPageId, id)
      boardState.removeSticker(currentPageId, id)
      boardState.removeStickyNote(currentPageId, id)
    }
    onDeselect()
    onBump()
  }

  const handleDuplicate = () => {
    for (const id of selectedIds) {
      const found = findObjectById(page, id)
      if (!found) continue
      const clone = { ...found.obj, id: crypto.randomUUID() }
      if ('x' in clone) (clone as Record<string, unknown>).x = (clone.x as number) + 20
      if ('y' in clone) (clone as Record<string, unknown>).y = (clone.y as number) + 20

      switch (found.type) {
        case 'stroke': boardState.addStroke(currentPageId, clone as never); break
        case 'text': boardState.addText(currentPageId, clone as never); break
        case 'latex': boardState.addLatex(currentPageId, clone as never); break
        case 'shape': boardState.addShape(currentPageId, clone as never); break
        case 'image': boardState.addImage(currentPageId, clone as never); break
        case 'annotation': boardState.addAnnotation(currentPageId, clone as never); break
        case 'sticker': boardState.addSticker(currentPageId, clone as never); break
        case 'stickyNote': boardState.addStickyNote(currentPageId, clone as never); break
      }
    }
    onBump()
  }

  const handleCopy = () => {
    const data = selectedIds.map(id => findObjectById(page, id)).filter(Boolean)
    try {
      localStorage.setItem('clipboard_objects', JSON.stringify(data))
    } catch { /* ignore */ }
  }

  const handleBringToFront = () => {
    for (const id of selectedIds) {
      const found = findObjectById(page, id)
      if (found && 'zIndex' in found.obj) {
        (found.obj as Record<string, unknown>).zIndex = 999
      }
    }
    onBump()
  }

  const handleSendToBack = () => {
    for (const id of selectedIds) {
      const found = findObjectById(page, id)
      if (found && 'zIndex' in found.obj) {
        (found.obj as Record<string, unknown>).zIndex = -1
      }
    }
    onBump()
  }

  const handleLock = () => {
    for (const id of selectedIds) {
      const found = findObjectById(page, id)
      if (found && 'locked' in found.obj) {
        (found.obj as Record<string, unknown>).locked = !(found.obj.locked as boolean)
      }
    }
    onBump()
  }

  const actions = [
    { icon: '📋', label: 'Copy', fn: handleCopy },
    { icon: '📑', label: 'Dup', fn: handleDuplicate },
    { icon: '🗑', label: 'Delete', fn: handleDelete },
    { icon: '⬆', label: 'Front', fn: handleBringToFront },
    { icon: '⬇', label: 'Back', fn: handleSendToBack },
    { icon: '🔒', label: 'Lock', fn: handleLock },
  ]

  return (
    <div
      className="pointer-events-auto fixed z-[150] flex items-center gap-0.5 rounded-lg px-1 py-1 shadow-lg"
      style={{
        left: Math.max(8, barX),
        top: Math.max(8, barY),
        backgroundColor: '#1e293b',
        border: '1px solid #334155',
      }}
    >
      {actions.map(a => (
        <button
          key={a.label}
          className="flex items-center gap-1 rounded px-2 py-1 text-xs text-gray-200 transition-colors hover:bg-slate-600"
          onClick={a.fn}
          title={a.label}
        >
          <span>{a.icon}</span>
          <span className="hidden sm:inline">{a.label}</span>
        </button>
      ))}
    </div>
  )
}
