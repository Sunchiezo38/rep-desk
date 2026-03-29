import type { Page } from '../board/types'

export function SplitPageSelector({
  pages,
  currentPageId,
  onSelect,
  onClose,
}: {
  pages: Page[]
  currentPageId: string
  onSelect: (pageId: string) => void
  onClose: () => void
}) {
  const others = pages.filter(p => p.id !== currentPageId)

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="w-80 rounded-lg bg-white p-5 shadow-xl" onClick={e => e.stopPropagation()}>
        <h3 className="mb-3 text-sm font-semibold text-gray-800">Выберите страницу для сравнения</h3>
        <div className="space-y-1">
          {others.map(p => (
            <button
              key={p.id}
              className="w-full rounded border border-gray-200 px-3 py-2 text-left text-sm text-gray-700 hover:bg-blue-50"
              onClick={() => onSelect(p.id)}
            >
              Страница {p.pageNumber}
              <span className="ml-2 text-xs text-gray-400">
                ({p.strokes.length + p.texts.length + p.shapes.length} объектов)
              </span>
            </button>
          ))}
        </div>
        {others.length === 0 && (
          <p className="text-sm text-gray-400">Создайте ещё одну страницу</p>
        )}
        <button className="mt-3 w-full rounded py-2 text-xs text-gray-500 hover:bg-gray-100" onClick={onClose}>
          Отмена
        </button>
      </div>
    </div>
  )
}
