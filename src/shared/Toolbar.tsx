import React from 'react'
import {
  MousePointer2,
  Hand,
  Pencil,
  Highlighter,
  Eraser,
  Type,
  FunctionSquare,
  Minus,
  MoveRight,
  Circle,
  Square,
  Undo2,
  Redo2,
  Download,
  LineChart,
  ImageIcon,
  CheckCircle2,
  BookOpen,
  Ruler,
  Compass,
  StickyNote,
  BarChart3,
} from 'lucide-react'
import type { Tool } from '../board/types'

const TOOLS: { id: Tool; icon: React.ReactNode; title: string }[] = [
  { id: 'select', icon: <MousePointer2 size={18} strokeWidth={1.8} />, title: 'Указатель (V)' },
  { id: 'hand', icon: <Hand size={18} strokeWidth={1.8} />, title: 'Рука (Space)' },
  { id: 'pen', icon: <Pencil size={18} strokeWidth={1.8} />, title: 'Карандаш (B)' },
  { id: 'highlighter', icon: <Highlighter size={18} strokeWidth={1.8} />, title: 'Маркер (H)' },
  { id: 'eraser', icon: <Eraser size={18} strokeWidth={1.8} />, title: 'Ластик (E)' },
  { id: 'text', icon: <Type size={18} strokeWidth={1.8} />, title: 'Текст (T)' },
  { id: 'latex', icon: <FunctionSquare size={18} strokeWidth={1.8} />, title: 'LaTeX (F)' },
]

const SHAPE_TOOLS: { id: Tool; icon: React.ReactNode; title: string }[] = [
  { id: 'line', icon: <Minus size={18} strokeWidth={1.8} />, title: 'Линия (L)' },
  { id: 'arrow', icon: <MoveRight size={18} strokeWidth={1.8} />, title: 'Стрелка (A)' },
  { id: 'circle', icon: <Circle size={18} strokeWidth={1.8} />, title: 'Круг (C)' },
  { id: 'rect', icon: <Square size={18} strokeWidth={1.8} />, title: 'Прямоугольник (R)' },
  { id: 'graph', icon: <LineChart size={18} strokeWidth={1.8} />, title: 'График (G)' },
  { id: 'image', icon: <ImageIcon size={18} strokeWidth={1.8} />, title: 'Изображение (I)' },
  { id: 'annotate', icon: <CheckCircle2 size={18} strokeWidth={1.8} />, title: 'Пометка (A)' },
]

const PEN_COLORS = [
  '#000000',
  '#E53935',
  '#1E88E5',
  '#43A047',
  '#FB8C00',
  '#757575',
  '#FFFFFF',
  '#8E24AA',
]

const HIGHLIGHTER_COLORS = [
  '#FFE066',
  '#A8E6CF',
  '#FFB3BA',
  '#BAE1FF',
  '#FFDAB9',
  '#E8D5F5',
]

const WIDTHS = [
  { value: 1, height: 1 },
  { value: 2, height: 2 },
  { value: 4, height: 4 },
]

const FONT_SIZES = [
  { value: 14, label: 'S' },
  { value: 20, label: 'M' },
  { value: 28, label: 'L' },
]

const FONT_FAMILIES = [
  { value: 'sans-serif', label: 'Sans' },
  { value: 'serif', label: 'Serif' },
  { value: 'monospace', label: 'Mono' },
]

interface ToolbarProps {
  activeTool: Tool
  activeColor: string
  activeWidth: number
  activeFontSize: number
  activeFontFamily: string
  canUndo: boolean
  canRedo: boolean
  onToolChange: (tool: Tool) => void
  onColorChange: (color: string) => void
  onWidthChange: (width: number) => void
  onFontSizeChange: (size: number) => void
  onFontFamilyChange: (family: string) => void
  onUndo: () => void
  onRedo: () => void
  onExport: () => void
  onImageImport?: () => void
  activeLineDash?: number[]
  onLineDashChange?: (dash: number[]) => void
  eraserSize?: number
  onEraserSizeChange?: (size: number) => void
  highlighterWidth?: number
  onHighlighterWidthChange?: (w: number) => void
  onAddNotebook?: () => void
  onAddRuler?: () => void
  onAddProtractor?: () => void
  onAddStickyNote?: () => void
  onAddDesmos?: () => void
  shapeFill?: boolean
  onShapeFillChange?: (fill: boolean) => void
  annotationType?: string
  onAnnotationTypeChange?: (type: string) => void
  annotationSize?: number
  onAnnotationSizeChange?: (size: number) => void
  textBold?: boolean
  textItalic?: boolean
  textUnderline?: boolean
  onTextBoldToggle?: () => void
  onTextItalicToggle?: () => void
  onTextUnderlineToggle?: () => void
}

export const Toolbar = React.memo(function Toolbar({
  activeTool,
  activeColor,
  activeWidth,
  activeFontSize,
  activeFontFamily,
  canUndo,
  canRedo,
  onToolChange,
  onColorChange,
  onWidthChange,
  onFontSizeChange,
  onFontFamilyChange,
  onUndo,
  onRedo,
  onExport,
  onImageImport,
  activeLineDash,
  onLineDashChange,
  eraserSize,
  onEraserSizeChange,
  highlighterWidth,
  onHighlighterWidthChange,
  onAddNotebook,
  onAddRuler,
  onAddProtractor,
  onAddStickyNote,
  onAddDesmos,
  shapeFill,
  onShapeFillChange,
  annotationType,
  onAnnotationTypeChange,
  annotationSize,
  onAnnotationSizeChange,
  textBold,
  textItalic,
  textUnderline,
  onTextBoldToggle,
  onTextItalicToggle,
  onTextUnderlineToggle,
}: ToolbarProps) {
  const showThickness = ['pen', 'highlighter', 'line', 'arrow', 'circle', 'rect'].includes(activeTool)
  const showFontSize = activeTool === 'text'
  const showLineDash = ['line', 'arrow', 'circle', 'rect'].includes(activeTool)
  const showEraserSize = activeTool === 'eraser'

  // Calculate popup panel position based on active tool index
  const toolIndex = TOOLS.findIndex(t => t.id === activeTool)
  const shapeIndex = SHAPE_TOOLS.findIndex(t => t.id === activeTool)
  const panelTop = toolIndex >= 0 ? toolIndex * 40 + 12 : shapeIndex >= 0 ? (TOOLS.length + 1) * 40 + shapeIndex * 40 + 12 : 200
  const hasPanel = showThickness || showEraserSize || showFontSize || showLineDash || (activeTool === 'annotate' && !!onAnnotationTypeChange)

  return (
    <div className="relative flex h-full w-14 flex-col items-center gap-1 overflow-y-auto py-2" style={{ borderRight: '1px solid var(--border)', backgroundColor: 'var(--bg-toolbar)', color: 'var(--text-primary)' }}>
      {TOOLS.map(t => (
        <ToolBtn
          key={t.id}
          icon={t.icon}
          title={t.title}
          active={activeTool === t.id}
          onClick={() => onToolChange(t.id)}
        />
      ))}

      <Divider />

      {SHAPE_TOOLS.map(t => (
        <ToolBtn
          key={t.id}
          icon={t.icon}
          title={t.title}
          active={activeTool === t.id}
          onClick={() => {
            if (t.id === 'image' && onImageImport) {
              onImageImport()
            } else {
              onToolChange(t.id)
            }
          }}
        />
      ))}

      {onAddNotebook && (
        <button className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-secondary)' }} onClick={onAddNotebook} title="Тетрадка"><BookOpen size={18} strokeWidth={1.8} /></button>
      )}
      {onAddRuler && (
        <button className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-secondary)' }} onClick={onAddRuler} title="Линейка"><Ruler size={18} strokeWidth={1.8} /></button>
      )}
      {onAddProtractor && (
        <button className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-secondary)' }} onClick={onAddProtractor} title="Транспортир"><Compass size={18} strokeWidth={1.8} /></button>
      )}
      {onAddStickyNote && (
        <button className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-secondary)' }} onClick={onAddStickyNote} title="Стикер-заметка"><StickyNote size={18} strokeWidth={1.8} /></button>
      )}
      {onAddDesmos && (
        <button className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-secondary)' }} onClick={onAddDesmos} title="Desmos"><BarChart3 size={18} strokeWidth={1.8} /></button>
      )}

      <Divider />

      {/* Recent custom colors */}
      {(() => {
        let recent: string[] = []
        try { recent = JSON.parse(localStorage.getItem('recent_colors') || '[]') } catch { /* ignore */ }
        return recent.length > 0 ? (
          <div className="flex gap-1 mb-0.5">
            {recent.slice(0, 3).map((c, i) => (
              <button
                key={`recent-${i}`}
                className={`rounded-full transition-shadow ${activeColor === c ? 'ring-2 ring-blue-400 ring-offset-1' : 'hover:ring-1 hover:ring-offset-1'}`}
                style={{ width: 14, height: 14, backgroundColor: c }}
                onClick={() => onColorChange(c)}
              />
            ))}
          </div>
        ) : null
      })()}

      {/* Color palette — always visible, compact */}
      <div className="grid grid-cols-2 gap-1">
        {(activeTool === 'highlighter' ? HIGHLIGHTER_COLORS : PEN_COLORS).map(color => (
          <button
            key={color}
            className={`h-4.5 w-4.5 rounded-full transition-shadow ${
              activeColor === color
                ? 'ring-2 ring-blue-400 ring-offset-1'
                : 'hover:ring-1 hover:ring-offset-1'
            }`}
            style={{
              width: 18, height: 18,
              backgroundColor: color,
              border: color === '#FFFFFF' ? '1px solid #ccc' : undefined,
            }}
            onClick={() => onColorChange(color)}
          />
        ))}
      </div>

      {/* Custom color picker */}
      <input
        type="color"
        value={activeColor}
        onChange={e => {
          const newColor = e.target.value
          onColorChange(newColor)
          try {
            let recent: string[] = []
            try { recent = JSON.parse(localStorage.getItem('recent_colors') || '[]') } catch { /* ignore */ }
            recent = [newColor, ...recent.filter(c => c !== newColor)].slice(0, 3)
            localStorage.setItem('recent_colors', JSON.stringify(recent))
          } catch { /* ignore */ }
        }}
        className="mt-0.5 h-5 w-8 cursor-pointer rounded border"
        style={{ borderColor: 'var(--border)' }}
        title="Выбрать цвет"
      />

      {/* Spacer */}
      <div className="flex-1" />

      {/* Undo / Redo / Export — always at bottom */}
      <Divider />

      {/* Tool options popup — appears to the RIGHT of toolbar */}
      {hasPanel && (
        <div
          className="fixed z-[60] ml-1 rounded-xl p-2.5 shadow-xl"
          style={{
            left: 56,
            top: Math.max(48, Math.min(panelTop, window.innerHeight - 300)),
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border)',
            minWidth: 48,
          }}
        >
          {showThickness && activeTool === 'highlighter' && onHighlighterWidthChange ? (
            <div className="flex flex-col items-center gap-1 mb-2">
              <span className="text-[9px]" style={{ color: 'var(--text-muted)' }}>Ширина</span>
              <input
                type="range" min={5} max={50} value={highlighterWidth ?? 20}
                onChange={e => onHighlighterWidthChange(Number(e.target.value))}
                className="w-10 accent-blue-500"
                style={{ writingMode: 'vertical-lr' as never, height: 60 }}
              />
              <span className="text-[9px] font-medium" style={{ color: 'var(--text-secondary)' }}>{highlighterWidth ?? 20}px</span>
            </div>
          ) : showThickness && (
            <div className="flex flex-col gap-1.5 mb-2">
              <span className="text-[9px] text-center" style={{ color: 'var(--text-muted)' }}>Толщина</span>
              {WIDTHS.map(w => (
                <button
                  key={w.value}
                  className={`flex h-6 w-10 items-center justify-center rounded transition-colors ${
                    activeWidth === w.value ? 'bg-blue-100' : 'hover:opacity-80'
                  }`}
                  onClick={() => onWidthChange(w.value)}
                >
                  <div className="rounded-full" style={{ width: 24, height: w.height, backgroundColor: 'var(--text-primary)' }} />
                </button>
              ))}
            </div>
          )}

          {showEraserSize && onEraserSizeChange && (
            <div className="flex flex-col items-center gap-1">
              <span className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{eraserSize}px</span>
              <input
                type="range" min={5} max={50} value={eraserSize ?? 20}
                onChange={e => onEraserSizeChange(Number(e.target.value))}
                className="w-10 accent-blue-500"
                style={{ writingMode: 'vertical-lr' as never, height: 60 }}
                title="Размер ластика"
              />
            </div>
          )}

          {showLineDash && onLineDashChange && (
            <div className="flex flex-col gap-1.5 mb-2">
              <span className="text-[9px] text-center" style={{ color: 'var(--text-muted)' }}>Стиль</span>
              {([
                { dash: [] as number[], label: '───' },
                { dash: [8, 4], label: '- - -' },
                { dash: [2, 4], label: '· · ·' },
              ] as const).map(d => (
                <button
                  key={d.label}
                  className={`flex h-6 w-10 items-center justify-center rounded text-[10px] transition-colors ${
                    JSON.stringify(activeLineDash ?? []) === JSON.stringify(d.dash) ? 'bg-blue-100 text-blue-700' : 'hover:opacity-80'
                  }`}
                  style={JSON.stringify(activeLineDash ?? []) === JSON.stringify(d.dash) ? undefined : { color: 'var(--text-secondary)' }}
                  onClick={() => onLineDashChange([...d.dash])}
                >{d.label}</button>
              ))}
              {onShapeFillChange && (
                <button
                  className={`flex h-7 w-full items-center justify-center gap-1 rounded text-[10px] transition-colors ${shapeFill ? 'bg-blue-100 text-blue-700' : 'hover:opacity-80'}`}
                  style={shapeFill ? undefined : { color: 'var(--text-secondary)' }}
                  onClick={() => onShapeFillChange(!shapeFill)}
                  title="Заливка"
                >■ {shapeFill ? 'ВКЛ' : 'ВЫКЛ'}</button>
              )}
            </div>
          )}

          {activeTool === 'annotate' && onAnnotationTypeChange && (
            <div className="flex flex-col gap-1">
              <div className="grid grid-cols-3 gap-1">
                {([
                  { type: 'check', icon: '✓', title: 'Правильно' },
                  { type: 'cross', icon: '✗', title: 'Ошибка' },
                  { type: 'question', icon: '?', title: 'Подумай' },
                  { type: 'warning', icon: '!', title: 'Важно' },
                  { type: 'star', icon: '⭐', title: 'Отлично' },
                  { type: 'heart', icon: '❤️', title: 'Молодец' },
                  { type: 'thumbsup', icon: '👍', title: 'Хорошо' },
                  { type: 'idea', icon: '💡', title: 'Идея' },
                  { type: 'wrong', icon: '❌', title: 'Неверно' },
                  { type: 'lightning', icon: '⚡', title: 'Быстро' },
                  { type: 'pin', icon: '📌', title: 'Запомни' },
                ] as const).map(a => (
                  <button
                    key={a.type}
                    className={`flex h-7 w-7 items-center justify-center rounded text-sm transition-colors ${annotationType === a.type ? 'bg-blue-100' : 'hover:opacity-80'}`}
                    onClick={() => onAnnotationTypeChange(a.type)}
                    title={a.title}
                  >{a.icon}</button>
                ))}
              </div>
              {onAnnotationSizeChange && (
                <div className="mt-1 flex flex-col items-center gap-0.5">
                  <input type="range" min={20} max={60} value={annotationSize ?? 30}
                    onChange={e => onAnnotationSizeChange(Number(e.target.value))}
                    className="w-full accent-blue-500" style={{ height: 16 }}
                  />
                  <span className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{annotationSize ?? 30}px</span>
                </div>
              )}
            </div>
          )}

          {showFontSize && onTextBoldToggle && (
            <div className="mb-2">
              <div className="flex gap-0.5 mb-1.5">
                <button className={`flex h-7 w-7 items-center justify-center rounded text-xs font-bold transition-colors ${textBold ? 'bg-blue-100 text-blue-700' : 'hover:opacity-80'}`} style={textBold ? undefined : { color: 'var(--text-secondary)' }} onClick={onTextBoldToggle}>B</button>
                <button className={`flex h-7 w-7 items-center justify-center rounded text-xs italic transition-colors ${textItalic ? 'bg-blue-100 text-blue-700' : 'hover:opacity-80'}`} style={textItalic ? undefined : { color: 'var(--text-secondary)' }} onClick={onTextItalicToggle}>I</button>
                <button className={`flex h-7 w-7 items-center justify-center rounded text-xs underline transition-colors ${textUnderline ? 'bg-blue-100 text-blue-700' : 'hover:opacity-80'}`} style={textUnderline ? undefined : { color: 'var(--text-secondary)' }} onClick={onTextUnderlineToggle}>U</button>
              </div>
              <div className="flex gap-1 mb-1.5">
                {FONT_SIZES.map(fs => (
                  <button key={fs.value} className={`flex h-6 w-8 items-center justify-center rounded text-xs transition-colors ${activeFontSize === fs.value ? 'bg-blue-100 text-blue-700' : 'hover:opacity-80'}`} style={activeFontSize === fs.value ? undefined : { color: 'var(--text-secondary)' }} onClick={() => onFontSizeChange(fs.value)}>{fs.label}</button>
                ))}
              </div>
              <div className="flex gap-1">
                {FONT_FAMILIES.map(ff => (
                  <button key={ff.value} className={`flex h-6 w-8 items-center justify-center rounded text-[10px] transition-colors ${activeFontFamily === ff.value ? 'bg-blue-100 text-blue-700' : 'hover:opacity-80'}`} style={{ fontFamily: ff.value, ...(activeFontFamily === ff.value ? {} : { color: 'var(--text-secondary)' }) }} onClick={() => onFontFamilyChange(ff.value)}>{ff.label}</button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Undo / Redo / Export */}
      <Divider />
      <div className="flex gap-1">
        <button
          className="flex h-8 w-8 items-center justify-center rounded transition-colors hover:bg-[var(--bg-hover)] disabled:opacity-30"
          style={{ color: 'var(--text-secondary)' }}
          disabled={!canUndo}
          onClick={onUndo}
          title="Отменить (Ctrl+Z)"
        >
          <Undo2 size={18} strokeWidth={1.8} />
        </button>
        <button
          className="flex h-8 w-8 items-center justify-center rounded transition-colors hover:bg-[var(--bg-hover)] disabled:opacity-30"
          style={{ color: 'var(--text-secondary)' }}
          disabled={!canRedo}
          onClick={onRedo}
          title="Повторить (Ctrl+Y)"
        >
          <Redo2 size={18} strokeWidth={1.8} />
        </button>
      </div>
      <button
        className="flex h-8 w-10 items-center justify-center rounded transition-colors hover:bg-[var(--bg-hover)]"
        style={{ color: 'var(--text-secondary)' }}
        onClick={onExport}
        title="Экспорт PNG"
      >
        <Download size={18} strokeWidth={1.8} />
      </button>
    </div>
  )
})

function ToolBtn({
  icon,
  title,
  active,
  onClick,
}: {
  icon: React.ReactNode
  title?: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
        active
          ? 'bg-blue-100 text-blue-700'
          : 'hover:bg-[var(--bg-hover)]'
      }`}
      style={active ? undefined : { color: 'var(--text-secondary)' }}
      onClick={onClick}
      title={title}
    >
      {icon}
    </button>
  )
}

function Divider() {
  return <div className="my-1 w-8 border-t" style={{ borderColor: 'var(--border)' }} />
}
