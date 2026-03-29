import type { Conspectus } from '../services/ConspectusService'
import katex from 'katex'

function renderMarkdownSimple(md: string): string {
  // Minimal markdown → HTML (no heavy deps)
  let html = md
    // Headers
    .replace(/^### (.+)$/gm, '<h3 class="text-lg font-semibold mt-6 mb-2">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-xl font-bold mt-8 mb-3 border-b pb-2">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-2xl font-bold mb-4">$1</h1>')
    // Bold
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Italic
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Blockquotes
    .replace(/^> (.+)$/gm, '<blockquote class="border-l-4 border-gray-300 pl-4 text-gray-600 my-1">$1</blockquote>')
    // Unordered list
    .replace(/^- (.+)$/gm, '<li class="ml-4">$1</li>')
    // Ordered list
    .replace(/^(\d+)\. (.+)$/gm, '<li class="ml-4">$2</li>')
    // Horizontal rule
    .replace(/^---$/gm, '<hr class="my-6 border-gray-200">')
    // Paragraphs (double newline)
    .replace(/\n\n/g, '</p><p class="my-2">')
    // Single newline in blockquotes
    .replace(/\n/g, '<br>')

  // Inline KaTeX: $...$
  html = html.replace(/\$([^$]+)\$/g, (_, tex) => {
    try {
      return katex.renderToString(tex, { throwOnError: false })
    } catch {
      return `<code>${tex}</code>`
    }
  })

  return `<p class="my-2">${html}</p>`
}

export function ConspectusPage({
  conspectus,
  pageSnapshots,
  onBack,
}: {
  conspectus: Conspectus
  pageSnapshots: string[]
  onBack: () => void
}) {
  const handlePrint = () => {
    const w = window.open('', '_blank')
    if (!w) return
    const content = document.getElementById('conspectus-content')?.innerHTML ?? ''
    w.document.write(`<!DOCTYPE html><html><head>
      <meta charset="utf-8">
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
      <style>body{font-family:sans-serif;max-width:800px;margin:40px auto;padding:0 20px;line-height:1.6}
      img{max-width:100%;border:1px solid #eee;border-radius:4px;margin:8px 0}
      h1{font-size:24px}h2{font-size:20px;border-bottom:1px solid #eee;padding-bottom:8px}
      blockquote{border-left:3px solid #ddd;padding-left:12px;color:#666;margin:4px 0}
      hr{border:none;border-top:1px solid #eee;margin:24px 0}</style>
      </head><body>${content}</body></html>`)
    w.document.close()
    setTimeout(() => w.print(), 500)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-3xl px-6 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-800">
            Конспект урока
          </h1>
          <div className="flex gap-2">
            <button
              className="rounded bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
              onClick={handlePrint}
            >
              Скачать PDF
            </button>
            <button
              className="rounded border px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
              onClick={onBack}
            >
              На главную
            </button>
          </div>
        </div>

        <div
          id="conspectus-content"
          className="rounded-lg bg-white p-8 shadow-sm"
        >
          <div
            className="prose prose-gray max-w-none"
            dangerouslySetInnerHTML={{
              __html: renderMarkdownSimple(conspectus.markdown),
            }}
          />

          {pageSnapshots.length > 0 && (
            <div className="mt-8 border-t pt-6">
              <h2 className="mb-4 text-xl font-bold">Доска</h2>
              <div className="space-y-4">
                {pageSnapshots.map((url, i) => (
                  <div key={i}>
                    <p className="mb-1 text-sm font-medium text-gray-500">
                      Страница {i + 1}
                    </p>
                    <img
                      src={url}
                      alt={`Page ${i + 1}`}
                      className="rounded border"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
