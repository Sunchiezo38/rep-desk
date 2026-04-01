import { useState, useEffect, useRef, useMemo } from 'react'

export interface Command {
  id: string
  label: string
  keywords: string[]
  icon: string
  shortcut?: string
  action: () => void
  category?: string
}

export function CommandPaletteV2({ commands, onClose }: {
  commands: Command[]
  onClose: () => void
}) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const filtered = useMemo(() => {
    if (!query.trim()) return commands
    const q = query.toLowerCase()
    return commands.filter(cmd =>
      cmd.label.toLowerCase().includes(q) ||
      cmd.keywords.some(kw => kw.includes(q))
    )
  }, [commands, query])

  useEffect(() => {
    setSelectedIndex(0)
  }, [filtered])

  // Scroll selected item into view
  useEffect(() => {
    const el = listRef.current?.children[selectedIndex] as HTMLElement | undefined
    el?.scrollIntoView({ block: 'nearest' })
  }, [selectedIndex])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation()
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(i => Math.min(i + 1, filtered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(i => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      filtered[selectedIndex].action()
      onClose()
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-start justify-center pt-[15vh]" onClick={onClose}>
      <div
        className="w-[520px] max-h-[60vh] rounded-xl shadow-2xl overflow-hidden"
        style={{ backgroundColor: 'var(--bg-primary, #fff)', border: '1px solid var(--border, #e5e7eb)' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b px-4 py-3" style={{ borderColor: 'var(--border, #e5e7eb)' }}>
          <span className="text-gray-400">🔍</span>
          <input
            ref={inputRef}
            className="flex-1 bg-transparent text-sm outline-none"
            style={{ color: 'var(--text-primary, #1a1a1a)' }}
            placeholder="Введите команду..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <kbd className="rounded border px-1.5 py-0.5 text-[10px]" style={{ color: 'var(--text-muted, #999)', borderColor: 'var(--border, #e5e7eb)' }}>ESC</kbd>
        </div>
        <div ref={listRef} className="overflow-y-auto" style={{ maxHeight: 'calc(60vh - 52px)' }}>
          {filtered.length === 0 && (
            <div className="px-4 py-8 text-center text-sm" style={{ color: 'var(--text-muted, #999)' }}>Ничего не найдено</div>
          )}
          {filtered.map((cmd, i) => (
            <div
              key={cmd.id}
              className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors ${i === selectedIndex ? 'bg-blue-50 dark:bg-blue-900/20' : 'hover:bg-gray-50 dark:hover:bg-gray-800/30'}`}
              onClick={() => { cmd.action(); onClose() }}
              onMouseEnter={() => setSelectedIndex(i)}
            >
              <span className="w-6 text-center text-sm">{cmd.icon}</span>
              <span className="flex-1 text-sm" style={{ color: 'var(--text-primary, #1a1a1a)' }}>{cmd.label}</span>
              {cmd.shortcut && (
                <kbd className="rounded border px-1.5 py-0.5 text-[10px]" style={{ color: 'var(--text-muted, #999)', borderColor: 'var(--border, #e5e7eb)' }}>{cmd.shortcut}</kbd>
              )}
            </div>
          ))}
        </div>
        <div className="border-t px-4 py-2 text-[10px]" style={{ color: 'var(--text-muted, #999)', borderColor: 'var(--border, #e5e7eb)' }}>
          ↑↓ навигация · Enter выполнить · Esc закрыть
        </div>
      </div>
    </div>
  )
}

// Default command list (actions are placeholders - consumer provides real ones)
export function createDefaultCommands(actions: Record<string, () => void>): Command[] {
  const a = (id: string) => actions[id] || (() => {})
  return [
    { id: 'pen', label: 'Карандаш', keywords: ['карандаш', 'pen', 'рисовать'], icon: '✏️', shortcut: 'B', action: a('pen'), category: 'Инструменты' },
    { id: 'eraser', label: 'Ластик', keywords: ['ластик', 'eraser', 'стереть'], icon: '⌫', shortcut: 'E', action: a('eraser'), category: 'Инструменты' },
    { id: 'text', label: 'Текст', keywords: ['текст', 'text', 'написать'], icon: '📝', shortcut: 'T', action: a('text'), category: 'Инструменты' },
    { id: 'formula', label: 'Формула LaTeX', keywords: ['формула', 'latex', 'katex'], icon: 'f(x)', shortcut: 'F', action: a('formula'), category: 'Инструменты' },
    { id: 'select', label: 'Указатель', keywords: ['указатель', 'select', 'выбрать'], icon: '↖', shortcut: 'V', action: a('select'), category: 'Инструменты' },
    { id: 'hand', label: 'Рука (pan)', keywords: ['рука', 'hand', 'двигать'], icon: '✋', shortcut: 'Space', action: a('hand'), category: 'Инструменты' },
    { id: 'highlighter', label: 'Маркер', keywords: ['маркер', 'highlighter', 'выделить'], icon: '🖍', shortcut: 'H', action: a('highlighter'), category: 'Инструменты' },
    { id: 'line', label: 'Линия', keywords: ['линия', 'line', 'прямая'], icon: '—', shortcut: 'L', action: a('line'), category: 'Фигуры' },
    { id: 'arrow', label: 'Стрелка', keywords: ['стрелка', 'arrow'], icon: '→', shortcut: 'A', action: a('arrow'), category: 'Фигуры' },
    { id: 'circle', label: 'Круг', keywords: ['круг', 'circle', 'окружность'], icon: '○', shortcut: 'C', action: a('circle'), category: 'Фигуры' },
    { id: 'rect', label: 'Прямоугольник', keywords: ['прямоугольник', 'rect', 'квадрат'], icon: '□', shortcut: 'R', action: a('rect'), category: 'Фигуры' },
    { id: 'graph', label: 'График функции', keywords: ['график', 'graph', 'функция'], icon: '📈', shortcut: 'G', action: a('graph'), category: 'Вставка' },
    { id: 'image', label: 'Изображение', keywords: ['изображение', 'image', 'картинка', 'фото'], icon: '🖼', shortcut: 'I', action: a('image'), category: 'Вставка' },
    { id: 'notebook', label: 'Тетрадный лист', keywords: ['тетрадка', 'notebook', 'лист'], icon: '📄', action: a('notebook'), category: 'Вставка' },
    { id: 'ruler', label: 'Линейка', keywords: ['линейка', 'ruler', 'измерить'], icon: '📏', action: a('ruler'), category: 'Вставка' },
    { id: 'protractor', label: 'Транспортир', keywords: ['транспортир', 'protractor', 'угол'], icon: '📐', action: a('protractor'), category: 'Вставка' },
    { id: 'sticker', label: 'Стикер-заметка', keywords: ['стикер', 'заметка', 'note'], icon: '📌', action: a('sticker'), category: 'Вставка' },
    { id: 'undo', label: 'Отменить', keywords: ['отменить', 'undo', 'назад'], icon: '↩', shortcut: 'Ctrl+Z', action: a('undo'), category: 'Действия' },
    { id: 'redo', label: 'Повторить', keywords: ['повторить', 'redo', 'вперёд'], icon: '↪', shortcut: 'Ctrl+Y', action: a('redo'), category: 'Действия' },
    { id: 'save', label: 'Сохранить', keywords: ['сохранить', 'save'], icon: '💾', shortcut: 'Ctrl+S', action: a('save'), category: 'Действия' },
    { id: 'export_png', label: 'Экспорт PNG', keywords: ['экспорт', 'export', 'png', 'картинка'], icon: '📥', action: a('export_png'), category: 'Действия' },
    { id: 'new_page', label: 'Новая страница', keywords: ['новая', 'страница', 'page'], icon: '📄', shortcut: 'N', action: a('new_page'), category: 'Действия' },
    { id: 'clear_page', label: 'Очистить страницу', keywords: ['очистить', 'clear', 'удалить'], icon: '🗑', action: a('clear_page'), category: 'Действия' },
    { id: 'zoom_reset', label: 'Сбросить масштаб', keywords: ['масштаб', 'zoom', '100%'], icon: '🔍', shortcut: 'Ctrl+0', action: a('zoom_reset'), category: 'Действия' },
    { id: 'solver', label: 'Решить уравнение', keywords: ['решить', 'solver', 'уравнение'], icon: '🔢', action: a('solver'), category: 'AI инструменты' },
    { id: 'geometry_calc', label: 'Геометрический калькулятор', keywords: ['геометрия', 'калькулятор', 'площадь'], icon: '📐', action: a('geometry_calc'), category: 'AI инструменты' },
    { id: 'converter', label: 'Конвертер единиц', keywords: ['конвертер', 'единицы', 'перевести'], icon: '🔄', action: a('converter'), category: 'AI инструменты' },
    { id: 'reference', label: 'Мат. справочник', keywords: ['справочник', 'reference', 'формулы', 'теория'], icon: '📖', action: a('reference'), category: 'AI инструменты' },
    { id: 'problems', label: 'Генератор задач', keywords: ['задача', 'генератор', 'problem'], icon: '🎲', action: a('problems'), category: 'AI инструменты' },
    { id: 'homework', label: 'Домашнее задание', keywords: ['домашнее', 'задание', 'дз'], icon: '📝', action: a('homework'), category: 'AI инструменты' },
    { id: 'quiz', label: 'Создать опрос', keywords: ['опрос', 'quiz', 'тест'], icon: '❓', action: a('quiz'), category: 'AI инструменты' },
    { id: 'invite', label: 'Пригласить ученика', keywords: ['пригласить', 'invite', 'ссылка'], icon: '🔗', action: a('invite'), category: 'Навигация' },
    { id: 'notes', label: 'Заметки', keywords: ['заметки', 'notes'], icon: '📝', action: a('notes'), category: 'Навигация' },
    { id: 'shortcuts', label: 'Горячие клавиши', keywords: ['горячие', 'клавиши', 'shortcuts'], icon: '⌨', shortcut: '?', action: a('shortcuts'), category: 'Навигация' },
    { id: 'presentation', label: 'Режим презентации', keywords: ['презентация', 'fullscreen'], icon: '▶️', action: a('presentation'), category: 'Навигация' },
    { id: 'dark_theme', label: 'Тёмная тема', keywords: ['тёмная', 'dark', 'ночная'], icon: '🌙', action: a('dark_theme'), category: 'Настройки' },
    { id: 'light_theme', label: 'Светлая тема', keywords: ['светлая', 'light', 'дневная'], icon: '☀️', action: a('light_theme'), category: 'Настройки' },
    { id: 'dashboard', label: 'К списку уроков', keywords: ['dashboard', 'главная', 'уроки', 'список'], icon: '🏠', action: a('dashboard'), category: 'Навигация' },
    { id: 'end_lesson', label: 'Завершить урок', keywords: ['завершить', 'end', 'стоп'], icon: '🔴', action: a('end_lesson'), category: 'Навигация' },
    { id: 'flashcards', label: 'Карточки повторения', keywords: ['карточки', 'flashcard', 'повторение'], icon: '🃏', action: a('flashcards'), category: 'AI инструменты' },
    { id: 'parent_report', label: 'Отчёт для родителя', keywords: ['отчёт', 'родитель', 'whatsapp'], icon: '📨', action: a('parent_report'), category: 'AI инструменты' },
  ]
}
