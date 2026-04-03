import React, { useState, useEffect, useRef } from 'react'
import type { Page } from '../board/types'

interface PagePanelProps {
  pages: Page[]
  currentPageId: string
  onPageSelect: (id: string) => void
  onAddPage?: () => void
  onDuplicate?: (id: string) => void
  onClear?: (id: string) => void
  onDelete?: (id: string) => void
  onToggleGrid?: (id: string) => void
  onReorder?: (fromIndex: number, toIndex: number) => void
  onSetBackground?: (id: string, color: string | undefined) => void
}

export const PagePanel = React.memo(function PagePanel({
  pages,
  currentPageId,
  onPageSelect,
  onAddPage,
  onDuplicate,
  onClear,
  onDelete,
  onToggleGrid,
  onReorder,
  onSetBackground,
}: PagePanelProps) {
  const [contextMenu, setContextMenu] = useState<{ pageId: string; x: number; y: number } | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)
  const dragFromIndex = useRef<number | null>(null)

  useEffect(() => {
    if (!contextMenu) return
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setContextMenu(null)
      }
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [contextMenu])

  const page = contextMenu ? pages.find(p => p.id === contextMenu.pageId) : null

  return (
    <div className="relative flex h-18 items-center gap-2 overflow-x-auto px-3" style={{ borderTop: '1px solid var(--border)', backgroundColor: 'var(--bg-page-panel)' }}>
      {pages.map((p, idx) => {
        const hasContent = p.strokes.length > 0 || p.texts.length > 0 || p.latexObjects.length > 0 || p.shapes.length > 0 || p.images.length > 0
        return (
          <div key={p.id} className="relative shrink-0" style={{ display: 'inline-flex' }}
            onDragOver={e => { e.preventDefault(); setDragOverIndex(idx) }}
            onDragLeave={() => setDragOverIndex(null)}
            onDrop={e => {
              e.preventDefault()
              setDragOverIndex(null)
              if (dragFromIndex.current !== null && dragFromIndex.current !== idx) {
                onReorder?.(dragFromIndex.current, idx)
              }
              dragFromIndex.current = null
            }}
          >
            {dragOverIndex === idx && (
              <div style={{ position: 'absolute', left: -2, top: 4, bottom: 4, width: 3, background: '#3b82f6', borderRadius: 2, zIndex: 10 }} />
            )}
            <button
              draggable
              onDragStart={() => { dragFromIndex.current = idx }}
              onDragEnd={() => { dragFromIndex.current = null; setDragOverIndex(null) }}
              className={`relative flex h-11 w-20 shrink-0 flex-col items-center justify-center rounded border text-xs transition-colors ${
                p.id === currentPageId
                  ? 'border-blue-400 bg-blue-50 font-medium text-blue-700'
                  : 'hover:bg-[var(--bg-hover)]'
              }`}
              style={p.id === currentPageId ? undefined : { borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}
              onClick={() => onPageSelect(p.id)}
              onContextMenu={e => {
                e.preventDefault()
                setContextMenu({ pageId: p.id, x: e.clientX, y: e.clientY })
              }}
            >
              {p.pageNumber}
              {hasContent && (
                <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-blue-400" />
              )}
            </button>
          </div>
        )
      })}
      {onAddPage && pages.length < 50 && (
        <button
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-dashed text-lg transition-colors hover:bg-[var(--bg-hover)]"
          style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
          onClick={onAddPage}
        >
          +
        </button>
      )}

      {contextMenu && page && (
        <div
          ref={menuRef}
          className="fixed z-[200] rounded-lg border py-1 shadow-lg"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)', left: contextMenu.x, top: contextMenu.y - 160 }}
        >
          <MenuBtn label="Дублировать" onClick={() => { onDuplicate?.(contextMenu.pageId); setContextMenu(null) }} />
          <MenuBtn label={page.gridType === 'grid' ? 'Без сетки' : 'Сетка'} onClick={() => { onToggleGrid?.(contextMenu.pageId); setContextMenu(null) }} />
          {onSetBackground && (
            <div className="px-4 py-1.5">
              <div className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Фон</div>
              <div className="flex gap-1">
                {[
                  { color: '#ffffff', label: 'Белый' },
                  { color: '#FFF8E7', label: 'Кремовый' },
                  { color: '#E3F2FD', label: 'Голубой' },
                  { color: '#E8F5E9', label: 'Зеленый' },
                  { color: '#ECEFF1', label: 'Серый' },
                ].map(bg => (
                  <button
                    key={bg.color}
                    title={bg.label}
                    className="w-5 h-5 rounded border hover:ring-2 hover:ring-blue-400"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: bg.color,
                      outline: page.pageBackgroundColor === bg.color || (!page.pageBackgroundColor && bg.color === '#ffffff') ? '2px solid #3b82f6' : 'none',
                      outlineOffset: 1,
                    }}
                    onClick={() => { onSetBackground(contextMenu.pageId, bg.color === '#ffffff' ? undefined : bg.color); setContextMenu(null) }}
                  />
                ))}
              </div>
            </div>
          )}
          <MenuBtn label="Очистить" onClick={() => { if (confirm('Очистить страницу?')) { onClear?.(contextMenu.pageId); setContextMenu(null) } }} />
          {pages.length > 1 && (
            <MenuBtn label="Удалить" danger onClick={() => { if (confirm('Удалить страницу?')) { onDelete?.(contextMenu.pageId); setContextMenu(null) } }} />
          )}
        </div>
      )}
    </div>
  )
})

function MenuBtn({ label, danger, onClick }: { label: string; danger?: boolean; onClick: () => void }) {
  return (
    <button
      className={`block w-full px-4 py-1.5 text-left text-xs transition-colors ${
        danger ? 'text-red-500 hover:bg-red-50' : 'hover:bg-[var(--bg-hover)]'
      }`}
      style={danger ? undefined : { color: 'var(--text-secondary)' }}
      onClick={onClick}
    >
      {label}
    </button>
  )
}
