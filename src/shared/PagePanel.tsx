import React from 'react'
import type { Page } from '../board/types'

interface PagePanelProps {
  pages: Page[]
  currentPageId: string
  onPageSelect: (id: string) => void
  onAddPage: () => void
}

export const PagePanel = React.memo(function PagePanel({ pages, currentPageId, onPageSelect, onAddPage }: PagePanelProps) {
  return (
    <div className="flex h-18 items-center gap-2 overflow-x-auto border-t border-gray-300 bg-white px-3">
      {pages.map(page => (
        <button
          key={page.id}
          className={`flex h-11 w-20 shrink-0 items-center justify-center rounded border text-xs transition-colors ${
            page.id === currentPageId
              ? 'border-blue-400 bg-blue-50 font-medium text-blue-700'
              : 'border-gray-300 bg-gray-50 text-gray-500 hover:bg-gray-100'
          }`}
          onClick={() => onPageSelect(page.id)}
        >
          {page.pageNumber}
        </button>
      ))}
      {pages.length < 50 && (
        <button
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-dashed border-gray-300 text-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          onClick={onAddPage}
        >
          +
        </button>
      )}
    </div>
  )
})
