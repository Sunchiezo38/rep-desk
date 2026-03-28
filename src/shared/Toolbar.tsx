import type { Tool } from '../board/types'

const COLORS = [
  '#000000',
  '#E53935',
  '#1E88E5',
  '#43A047',
  '#FB8C00',
  '#757575',
]

const WIDTHS = [
  { value: 1, label: 'Thin' },
  { value: 2, label: 'Normal' },
  { value: 4, label: 'Thick' },
]

interface ToolbarProps {
  activeTool: Tool
  activeColor: string
  activeWidth: number
  onToolChange: (tool: Tool) => void
  onColorChange: (color: string) => void
  onWidthChange: (width: number) => void
}

export function Toolbar({
  activeTool,
  activeColor,
  activeWidth,
  onToolChange,
  onColorChange,
  onWidthChange,
}: ToolbarProps) {
  return (
    <div className="flex w-14 flex-col items-center gap-2 border-r border-gray-300 bg-white py-3">
      {/* Tools */}
      <ToolButton
        label="P"
        active={activeTool === 'pen'}
        onClick={() => onToolChange('pen')}
      />
      <ToolButton
        label="E"
        active={activeTool === 'eraser'}
        onClick={() => onToolChange('eraser')}
      />

      <div className="my-1 w-8 border-t border-gray-200" />

      {/* Colors */}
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

      <div className="my-1 w-8 border-t border-gray-200" />

      {/* Thickness */}
      <div className="flex flex-col gap-1.5">
        {WIDTHS.map(w => (
          <button
            key={w.value}
            className={`flex h-6 w-10 items-center justify-center rounded transition-colors ${
              activeWidth === w.value
                ? 'bg-blue-100'
                : 'hover:bg-gray-100'
            }`}
            onClick={() => onWidthChange(w.value)}
          >
            <div
              className="rounded-full bg-gray-700"
              style={{ width: 24, height: w.value }}
            />
          </button>
        ))}
      </div>
    </div>
  )
}

function ToolButton({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      className={`flex h-10 w-10 items-center justify-center rounded-lg text-sm font-medium transition-colors ${
        active
          ? 'bg-blue-100 text-blue-700'
          : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
      }`}
      onClick={onClick}
    >
      {label}
    </button>
  )
}
