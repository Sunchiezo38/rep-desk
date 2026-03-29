import React from 'react'
import type { Tool } from '../board/types'

const TOOLS: { id: Tool; label: string; title: string }[] = [
  { id: 'select', label: '↖', title: 'Select (V)' },
  { id: 'pen', label: 'P', title: 'Pen (B)' },
  { id: 'eraser', label: 'E', title: 'Eraser (E)' },
  { id: 'text', label: 'T', title: 'Text (T)' },
  { id: 'latex', label: 'f', title: 'LaTeX (F)' },
]

const SHAPE_TOOLS: { id: Tool; label: string; title: string }[] = [
  { id: 'line', label: '/', title: 'Line (L)' },
  { id: 'circle', label: '○', title: 'Circle (C)' },
  { id: 'rect', label: '□', title: 'Rectangle (R)' },
]

const COLORS = [
  '#000000',
  '#E53935',
  '#1E88E5',
  '#43A047',
  '#FB8C00',
  '#757575',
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
}: ToolbarProps) {
  const showThickness = ['pen', 'line', 'circle', 'rect'].includes(activeTool)
  const showFontSize = activeTool === 'text'

  return (
    <div className="flex h-full w-14 flex-col items-center gap-1.5 overflow-y-auto border-r border-gray-300 bg-white py-3">
      {TOOLS.map(t => (
        <ToolBtn
          key={t.id}
          label={t.label}
          title={t.title}
          active={activeTool === t.id}
          onClick={() => onToolChange(t.id)}
        />
      ))}

      <Divider />

      {SHAPE_TOOLS.map(t => (
        <ToolBtn
          key={t.id}
          label={t.label}
          title={t.title}
          active={activeTool === t.id}
          onClick={() => onToolChange(t.id)}
        />
      ))}

      <Divider />

      <div className="grid grid-cols-2 gap-1.5">
        {COLORS.map(color => (
          <button
            key={color}
            className={`h-5 w-5 rounded-full transition-shadow ${
              activeColor === color
                ? 'ring-2 ring-blue-400 ring-offset-1'
                : 'hover:ring-1 hover:ring-gray-300 hover:ring-offset-1'
            }`}
            style={{ backgroundColor: color }}
            onClick={() => onColorChange(color)}
          />
        ))}
      </div>

      <Divider />

      {showThickness && (
        <div className="flex flex-col gap-1.5">
          {WIDTHS.map(w => (
            <button
              key={w.value}
              className={`flex h-6 w-10 items-center justify-center rounded transition-colors ${
                activeWidth === w.value ? 'bg-blue-100' : 'hover:bg-gray-100'
              }`}
              onClick={() => onWidthChange(w.value)}
            >
              <div
                className="rounded-full bg-gray-700"
                style={{ width: 24, height: w.height }}
              />
            </button>
          ))}
        </div>
      )}

      {showFontSize && (
        <div className="flex flex-col gap-1.5">
          {FONT_SIZES.map(fs => (
            <button
              key={fs.value}
              className={`flex h-6 w-10 items-center justify-center rounded text-xs transition-colors ${
                activeFontSize === fs.value
                  ? 'bg-blue-100 font-medium text-blue-700'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
              onClick={() => onFontSizeChange(fs.value)}
            >
              {fs.label}
            </button>
          ))}
        </div>
      )}

      {showFontSize && (
        <div className="flex flex-col gap-1.5">
          {FONT_FAMILIES.map(ff => (
            <button
              key={ff.value}
              className={`flex h-6 w-10 items-center justify-center rounded text-xs transition-colors ${
                activeFontFamily === ff.value
                  ? 'bg-blue-100 font-medium text-blue-700'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
              style={{ fontFamily: ff.value }}
              onClick={() => onFontFamilyChange(ff.value)}
            >
              {ff.label}
            </button>
          ))}
        </div>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Undo / Redo / Export */}
      <Divider />
      <div className="flex gap-1">
        <button
          className="flex h-8 w-8 items-center justify-center rounded text-sm transition-colors hover:bg-gray-100 disabled:opacity-30"
          disabled={!canUndo}
          onClick={onUndo}
          title="Undo (Ctrl+Z)"
        >
          ↩
        </button>
        <button
          className="flex h-8 w-8 items-center justify-center rounded text-sm transition-colors hover:bg-gray-100 disabled:opacity-30"
          disabled={!canRedo}
          onClick={onRedo}
          title="Redo (Ctrl+Y)"
        >
          ↪
        </button>
      </div>
      <button
        className="flex h-8 w-10 items-center justify-center rounded text-sm transition-colors hover:bg-gray-100"
        onClick={onExport}
        title="Export PNG"
      >
        📥
      </button>
    </div>
  )
})

function ToolBtn({
  label,
  title,
  active,
  onClick,
}: {
  label: string
  title?: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition-colors ${
        active
          ? 'bg-blue-100 text-blue-700'
          : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
      }`}
      onClick={onClick}
      title={title}
    >
      {label}
    </button>
  )
}

function Divider() {
  return <div className="my-1 w-8 border-t border-gray-200" />
}
