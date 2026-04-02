import { useEffect, useRef } from 'react'

interface MenuItem {
  id: string
  icon: string
  label: string
  shortcut?: string
  onClick: () => void
}

interface ContextMenuProps {
  x: number
  y: number
  items: MenuItem[]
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
      style={{
        left: x,
        top: y,
        minWidth: 180,
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border)',
        color: 'var(--text-primary)',
      }}
    >
      {items.map(item => (
        <button
          key={item.id}
          className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-[var(--bg-hover)]"
          style={{ color: 'var(--text-primary)' }}
          onClick={() => { item.onClick(); onClose() }}
        >
          <span>{item.icon}</span>
          <span>{item.label}</span>
          {item.shortcut && <span className="ml-auto text-xs" style={{ color: 'var(--text-muted)' }}>{item.shortcut}</span>}
        </button>
      ))}
    </div>
  )
}
