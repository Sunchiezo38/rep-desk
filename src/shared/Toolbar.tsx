const PLACEHOLDER_TOOLS = [
  { id: 'pen', label: 'P' },
  { id: 'eraser', label: 'E' },
  { id: 'text', label: 'T' },
  { id: 'shapes', label: 'S' },
]

export function Toolbar() {
  return (
    <div className="flex w-14 flex-col items-center gap-2 border-r border-gray-300 bg-white py-3">
      {PLACEHOLDER_TOOLS.map((tool) => (
        <div
          key={tool.id}
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-sm font-medium text-gray-400"
        >
          {tool.label}
        </div>
      ))}
    </div>
  )
}
