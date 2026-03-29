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
    <div className="flex h-full w-[300px] flex-col border-l border-gray-300 bg-white">
      <div className="flex items-center justify-between border-b border-gray-200 px-3 py-2">
        <span className="text-sm font-medium text-gray-700">Заметки</span>
        <button className="text-xs text-gray-400 hover:text-gray-600" onClick={onClose}>&times;</button>
      </div>

      <div className="flex gap-1 border-b border-gray-100 px-3 py-1.5">
        <button className="rounded border px-2 py-0.5 text-xs text-gray-500 hover:bg-gray-100" onClick={insertTimestamp}>
          Время
        </button>
        <button
          className="rounded border px-2 py-0.5 text-xs text-gray-500 hover:bg-gray-100"
          onClick={() => setText(t => t + '\n---\n')}
        >
          ---
        </button>
      </div>

      <textarea
        ref={textareaRef}
        className="flex-1 resize-none px-3 py-2 text-sm text-gray-700 focus:outline-none"
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Заметки по уроку... (видите только вы)"
        onKeyDown={e => e.stopPropagation()}
      />

      <div className="border-t border-gray-100 px-3 py-2">
        <label className="flex items-center gap-2 text-xs text-gray-500">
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
