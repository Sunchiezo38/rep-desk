import { useState, useMemo } from 'react'
import type { Conspectus } from '../services/ConspectusService'
import { ReplayRecorder } from '../board/replay/ReplayRecorder'
import { generateConspectusHTML } from '../services/ConspectusTemplate'
import { loadProfile } from './ProfilePage'
import { showToast } from '../shared/Toast'
import katex from 'katex'

function formatTimestamp(ms: number): string {
  const sec = Math.floor(ms / 1000)
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function renderMarkdownSimple(md: string): string {
  // Escape user text first to prevent XSS, then apply markdown transformations
  // Preserve $...$ and $$...$$ blocks before escaping
  const mathBlocks: string[] = []
  let escaped = md.replace(/\$\$([^$]+)\$\$/g, (_, tex) => {
    mathBlocks.push(`$$${tex}$$`)
    return `\x00MATH${mathBlocks.length - 1}\x00`
  }).replace(/\$([^$]+)\$/g, (_, tex) => {
    mathBlocks.push(`$${tex}$`)
    return `\x00MATH${mathBlocks.length - 1}\x00`
  })

  escaped = escapeHtml(escaped)

  // Restore math blocks after escaping
  escaped = escaped.replace(/\x00MATH(\d+)\x00/g, (_, i) => mathBlocks[Number(i)])

  let html = escaped
    .replace(/^### (.+)$/gm, '<h3 class="text-lg font-semibold mt-6 mb-2 flex items-center gap-2"><span class="text-blue-400">\u25B8</span>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-xl font-bold mt-8 mb-3 border-b pb-2 flex items-center gap-2"><span class="text-blue-500">\u25A0</span>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-2xl font-bold mb-4 flex items-center gap-2"><span class="text-blue-600">\u25C6</span>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^&gt; (.+)$/gm, '<blockquote class="border-l-4 border-gray-300 pl-4 text-gray-600 my-1">$1</blockquote>')
    .replace(/^- (.+)$/gm, '<li class="ml-4">$1</li>')
    .replace(/^(\d+)\. (.+)$/gm, '<li class="ml-4">$2</li>')
    .replace(/^---$/gm, '<hr class="my-6 border-gray-200">')
    .replace(/\n\n/g, '</p><p class="my-2">')
    .replace(/\n/g, '<br>')

  // Display math: $$...$$
  html = html.replace(/\$\$([^$]+)\$\$/g, (_, tex) => {
    try {
      return katex.renderToString(tex.trim(), { throwOnError: false, displayMode: true })
    } catch {
      return `<code>${tex}</code>`
    }
  })

  // Inline math: $...$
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
  const [copied, setCopied] = useState(false)

  const renderedHtml = renderMarkdownSimple(conspectus.markdown)

  // Load smart snapshots from localStorage
  const smartSnapshots = useMemo(
    () => ReplayRecorder.loadSnapshots(conspectus.lessonId),
    [conspectus.lessonId],
  )
  const allSnapshots = smartSnapshots.length > 0 ? smartSnapshots : pageSnapshots.map((url, i) => ({ timestamp: 0, pageNumber: i + 1, dataUrl: url }))

  const handlePrint = () => {
    const w = window.open('', '_blank')
    if (!w) return
    const content = document.getElementById('conspectus-content')?.innerHTML ?? ''
    w.document.write(`<!DOCTYPE html><html><head>
      <meta charset="utf-8">
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
      <style>body{font-family:sans-serif;max-width:700px;margin:40px auto;padding:0 20px;line-height:1.6}
      img{max-width:100%;border:1px solid #eee;border-radius:4px;margin:8px 0}
      h1{font-size:24px}h2{font-size:20px;border-bottom:1px solid #eee;padding-bottom:8px}
      blockquote{border-left:3px solid #ddd;padding-left:12px;color:#666;margin:4px 0}
      hr{border:none;border-top:1px solid #eee;margin:24px 0}
      @media print{body{margin:20px}}</style>
      </head><body>${content}</body></html>`)
    w.document.close()
    setTimeout(() => w.print(), 500)
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(conspectus.markdown)
    setCopied(true)
    showToast('Конспект скопирован', 'success')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownloadMd = () => {
    const blob = new Blob([conspectus.markdown], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `conspectus_${conspectus.topic || 'lesson'}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleDownloadHtml = () => {
    const profile = loadProfile()
    const fullHtml = generateConspectusHTML({
      markdown: conspectus.markdown,
      teacherName: profile.name,
      teacherContact: profile.contact,
      brandColor: profile.brandColor,
      logoDataUrl: profile.logoDataUrl || undefined,
      lessonDate: conspectus.createdAt.toLocaleDateString('ru-RU'),
      lessonDuration: 0,
      studentName: '',
      snapshots: smartSnapshots,
    })
    const blob = new Blob([fullHtml], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `conspectus_${conspectus.topic || 'lesson'}.html`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      <div className="mx-auto max-w-[700px] px-6 py-8">
        <div className="mb-6 flex items-center justify-between">
          <button
            className="rounded-full border px-4 py-1.5 text-sm transition-colors hover:bg-[var(--bg-hover)]"
            style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
            onClick={onBack}
          >
            &larr; Назад
          </button>
          <div className="flex gap-2">
            <button
              className="rounded-full border px-4 py-1.5 text-xs transition-colors hover:bg-[var(--bg-hover)]"
              style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
              onClick={handleCopy}
            >
              {copied ? '\u2713 \u0421\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u043E' : '\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C'}
            </button>
            <button
              className="rounded-full border px-4 py-1.5 text-xs transition-colors hover:bg-[var(--bg-hover)]"
              style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
              onClick={handleDownloadMd}
              title="\u0421\u043A\u0430\u0447\u0430\u0442\u044C .md"
            >
              .md
            </button>
            <button
              className="rounded-full border px-4 py-1.5 text-xs transition-colors hover:bg-[var(--bg-hover)]"
              style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
              onClick={handleDownloadHtml}
              title="\u0421\u043A\u0430\u0447\u0430\u0442\u044C .html"
            >
              .html
            </button>
            <button
              className="rounded-full bg-blue-500 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-600 transition-colors"
              onClick={handlePrint}
            >
              {'\u041F\u0435\u0447\u0430\u0442\u044C'}
            </button>
          </div>
        </div>

        <div
          id="conspectus-content"
          className="rounded-xl p-8"
          style={{ backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow)', color: 'var(--text-primary)' }}
        >
          {/* Badge + Title */}
          <div className="mb-2">
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-600">{'\u0410\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u043A\u043E\u043D\u0441\u043F\u0435\u043A\u0442'}</span>
          </div>
          <h1 className="mb-2 text-2xl font-bold">
            {'\u041A\u043E\u043D\u0441\u043F\u0435\u043A\u0442 \u0443\u0440\u043E\u043A\u0430'}{conspectus.topic ? `: ${conspectus.topic}` : ''}
          </h1>

          {/* Metadata */}
          <div className="mb-6 flex flex-wrap items-center gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
            <span>{conspectus.createdAt.toLocaleDateString('ru-RU')}</span>
            {conspectus.keyPoints.length > 0 && (
              <><span>{'\u00B7'}</span><span>{conspectus.keyPoints.length} {'\u0442\u0435\u0437\u0438\u0441\u043E\u0432'}</span></>
            )}
            {pageSnapshots.length > 0 && (
              <><span>{'\u00B7'}</span><span>{pageSnapshots.length} {'\u0441\u0442\u0440. \u0434\u043E\u0441\u043A\u0438'}</span></>
            )}
          </div>

          {/* Print-friendly note */}
          <p className="mb-6 text-[11px] italic" style={{ color: 'var(--text-muted)' }}>{'\u0414\u043B\u044F \u043F\u0435\u0447\u0430\u0442\u0438 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 \u043A\u043D\u043E\u043F\u043A\u0443 \u00AB\u041F\u0435\u0447\u0430\u0442\u044C\u00BB \u0432\u0432\u0435\u0440\u0445\u0443 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u044B \u2014 \u043A\u043E\u043D\u0441\u043F\u0435\u043A\u0442 \u043E\u0442\u0444\u043E\u0440\u043C\u0430\u0442\u0438\u0440\u043E\u0432\u0430\u043D \u0434\u043B\u044F \u043F\u0435\u0447\u0430\u0442\u0438.'}</p>

          <div
            className="prose prose-gray max-w-none"
            dangerouslySetInnerHTML={{ __html: renderedHtml }}
          />

          {allSnapshots.length > 0 && (
            <div className="mt-8 border-t pt-6" style={{ borderColor: 'var(--border)' }}>
              <h2 className="mb-4 text-xl font-bold flex items-center gap-2"><span className="text-blue-500">{'\u25A0'}</span>{'\u0414\u043E\u0441\u043A\u0430'}</h2>
              <div className="space-y-4">
                {allSnapshots.map((snap, i) => (
                  <div key={i} className="text-center">
                    <img
                      src={snap.dataUrl}
                      alt={`Страница ${snap.pageNumber}`}
                      loading="lazy"
                      className="mx-auto rounded border shadow-sm"
                      style={{ maxWidth: '100%' }}
                    />
                    <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                      Стр. {snap.pageNumber}
                      {snap.timestamp > 0 && ` · ${formatTimestamp(snap.timestamp)}`}
                    </p>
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
