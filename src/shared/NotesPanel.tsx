import { useState, useEffect, useRef } from 'react'

export function NotesPanel({
  lessonId,
  elapsedSeconds,
  onClose,
}: {
  lessonId: string
  elapsedSeconds: number
  onClose: () => void
}) {
  const key = `notes_${lessonId}`
  const [text, setText] = useState(() => localStorage.getItem(key) ?? '')
  const [includeInConspectus, setIncludeInConspectus] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Auto-save
  useEffect(() => {
    const t = setTimeout(() => {
      try { localStorage.setItem(key, text) } catch { /* ok */ }
    }, 1000)
    return () => clearTimeout(t)
  }, [text, key])

  const insertTimestamp = () => {
    const min = String(Math.floor(elapsedSeconds / 60)).padStart(2, '0')
    const sec = String(elapsedSeconds % 60).padStart(2, '0')
    const stamp = `[${min}:${sec}] `
    const ta = textareaRef.current
    if (ta) {
      const start = ta.selectionStart
      const before = text.slice(0, start)
      const after = text.slice(ta.selectionEnd)
      setText(before + stamp + after)
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + stamp.length
        ta.focus()
      })
    }
  }

  return (
    <div className="flex h-full w-[300px] flex-col border-l" style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border)' }}>
      <div className="flex items-center justify-between border-b px-3 py-2" style={{ borderColor: 'var(--border)' }}>
        <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Заметки</span>
        <button className="text-xs" style={{ color: 'var(--text-muted)' }} onClick={onClose}>&times;</button>
      </div>

      <div className="flex gap-1 border-b px-3 py-1.5" style={{ borderColor: 'var(--border-light)' }}>
        <button className="rounded border px-2 py-0.5 text-xs" style={{ color: 'var(--text-secondary)', borderColor: 'var(--border)' }} onClick={insertTimestamp}>
          Время
        </button>
        <button
          className="rounded border px-2 py-0.5 text-xs"
          style={{ color: 'var(--text-secondary)', borderColor: 'var(--border)' }}
          onClick={() => setText(t => t + '\n---\n')}
        >
          ---
        </button>
      </div>

      <textarea
        ref={textareaRef}
        className="flex-1 resize-none px-3 py-2 text-sm focus:outline-none"
        style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Заметки по уроку... (видите только вы)"
        onKeyDown={e => e.stopPropagation()}
      />

      <div className="border-t px-3 py-2" style={{ borderColor: 'var(--border-light)' }}>
        <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <input
            type="checkbox"
            checked={includeInConspectus}
            onChange={e => setIncludeInConspectus(e.target.checked)}
          />
          Включить в конспект
        </label>
      </div>
    </div>
  )
}
