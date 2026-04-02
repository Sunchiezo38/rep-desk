import { useState, useMemo, useEffect, useRef } from 'react'

export interface Command {
  id: string
  label: string
  keywords: string[]
  hotkey?: string
  action: () => void
}

export function CommandPalette({
  commands,
  onClose,
}: {
  commands: Command[]
  onClose: () => void
}) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => {
    if (!query.trim()) return commands
    const q = query.toLowerCase()
    return commands.filter(c =>
      c.label.toLowerCase().includes(q) ||
      c.keywords.some(k => k.includes(q))
    )
  }, [commands, query])

  useEffect(() => {
    setSelectedIndex(0)
  }, [filtered])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const execute = (cmd: Command) => {
    cmd.action()
    onClose()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation()
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex(i => Math.min(i + 1, filtered.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex(i => Math.max(i - 1, 0)) }
    else if (e.key === 'Enter' && filtered[selectedIndex]) { execute(filtered[selectedIndex]) }
    else if (e.key === 'Escape') { onClose() }
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-start justify-center pt-[15vh] bg-black/30" onClick={onClose}>
      <div className="w-[450px] rounded-xl shadow-2xl max-h-[80vh] overflow-y-auto" style={{ backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow)' }} onClick={e => e.stopPropagation()}>
        <input
          ref={inputRef}
          className="w-full rounded-t-xl border-b px-4 py-3 text-sm focus:outline-none"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Введите команду..."
        />
        <div className="max-h-[300px] overflow-y-auto py-1">
          {filtered.length === 0 ? (
            <p className="px-4 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>Ничего не найдено</p>
          ) : (
            filtered.map((cmd, i) => (
              <button
                key={cmd.id}
                className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm ${
                  i === selectedIndex ? 'bg-blue-50 text-blue-700' : 'hover:bg-[var(--bg-hover)]'
                }`}
                style={i === selectedIndex ? undefined : { color: 'var(--text-secondary)' }}
                onClick={() => execute(cmd)}
                onMouseEnter={() => setSelectedIndex(i)}
              >
                <span>{cmd.label}</span>
                {cmd.hotkey && (
                  <kbd className="rounded border px-1.5 py-0.5 font-mono text-[10px]" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-muted)' }}>
                    {cmd.hotkey}
                  </kbd>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
