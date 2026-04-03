import { useEffect, useRef } from 'react'

export interface ContextMenuItem {
  id: string
  icon?: string
  label?: string
  shortcut?: string
  onClick?: () => void
  danger?: boolean
  disabled?: boolean
}

interface ContextMenuProps {
  x: number
  y: number
  items: ContextMenuItem[]
  onClose: () => void
}

export function ContextMenu({ x, y, items, onClose }: ContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('mousedown', handleClick)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleKey)
    }
  }, [onClose])

  return (
    <div
      ref={ref}
      className="fixed z-[200] rounded-lg border py-1 shadow-xl"
      style={{ left: x, top: y, minWidth: 180, backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
    >
      {items.map((item, i) =>
        item.id === 'separator' ? <div key={`sep-${i}`} className="my-1 h-px" style={{ backgroundColor: 'var(--border)' }} /> : (
          <button key={item.id} disabled={item.disabled} className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm transition-colors ${item.disabled ? 'opacity-40 cursor-not-allowed' : item.danger ? 'text-red-500 hover:bg-red-500/10' : 'hover:bg-[var(--bg-hover)]'}`} onClick={() => { if (item.onClick) { item.onClick(); onClose() } }}>
            {item.icon && <span className="w-4 text-center">{item.icon}</span>}
            <span>{item.label}</span>
            {item.shortcut && <span className="ml-auto text-xs" style={{ color: 'var(--text-muted)' }}>{item.shortcut}</span>}
          </button>
        )
      )}
    </div>
  )
}