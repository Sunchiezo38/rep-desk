export function PagePanel() {
  const placeholderPages = [1]

  return (
    <div className="flex h-18 items-center gap-2 border-t border-gray-300 bg-white px-3">
      {placeholderPages.map((page) => (
        <div
          key={page}
          className="flex h-12 w-20 items-center justify-center rounded border border-gray-300 bg-gray-50 text-xs text-gray-400"
        >
          {page}
        </div>
      ))}
    </div>
  )
}
