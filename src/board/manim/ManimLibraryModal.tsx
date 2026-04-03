import { useState, useEffect } from 'react'
import { manimService, type ManimScene } from '../../services/ManimService'
import { showToast } from '../../shared/Toast'

export function ManimLibraryModal({
  onInsertGif,
  onClose,
}: {
  onInsertGif: (url: string, width: number, height: number) => void
  onClose: () => void
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const [tab, setTab] = useState<'library' | 'custom'>('library')
  const [scenes, setScenes] = useState<ManimScene[]>([])
  const [rendering, setRendering] = useState<string | null>(null)
  const [results, setResults] = useState<Record<string, string>>({})

  // Custom tab
  const [customLatex, setCustomLatex] = useState('')
  const [animType, setAnimType] = useState('write')
  const [customRendering, setCustomRendering] = useState(false)
  const [customResult, setCustomResult] = useState<string | null>(null)

  useEffect(() => {
    manimService.listScenes().then(setScenes)
  }, [])

  const handleRender = async (sceneId: string) => {
    setRendering(sceneId)
    const result = await manimService.renderScene(sceneId, 'gif', 'low')
    setRendering(null)
    if (result.error) {
      showToast(result.error, 'error')
    } else if (result.url) {
      setResults(prev => ({ ...prev, [sceneId]: manimService.getFullUrl(result.url!) }))
      showToast(`Готово! ${result.file_size_kb} KB`, 'success')
    }
  }

  const handleCustomRender = async () => {
    const expressions = customLatex.split('\n').map(l => l.trim()).filter(Boolean)
    if (expressions.length === 0) return
    setCustomRendering(true)
    const result = await manimService.renderCustom(expressions, animType)
    setCustomRendering(false)
    if (result.error) {
      showToast(result.error, 'error')
    } else if (result.url) {
      setCustomResult(manimService.getFullUrl(result.url!))
      showToast('Готово!', 'success')
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="max-h-[85vh] w-[680px] overflow-y-auto rounded-xl p-6 shadow-2xl" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onClick={e => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Manim Анимации</h2>
          <button className="hover:opacity-70" style={{ color: 'var(--text-muted)' }} onClick={onClose}>&times;</button>
        </div>

        {/* Tabs */}
        <div className="mb-4 flex gap-2">
          <button className={`rounded px-4 py-1.5 text-sm ${tab === 'library' ? 'bg-blue-500 text-white' : 'hover:bg-[var(--bg-hover)]'}`}
            style={tab !== 'library' ? { backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' } : undefined}
            onClick={() => setTab('library')}>Готовые анимации</button>
          <button className={`rounded px-4 py-1.5 text-sm ${tab === 'custom' ? 'bg-blue-500 text-white' : 'hover:bg-[var(--bg-hover)]'}`}
            style={tab !== 'custom' ? { backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' } : undefined}
            onClick={() => setTab('custom')}>Своя формула</button>
        </div>

        {tab === 'library' && (
          scenes.length === 0 ? (
            <div className="rounded-xl border border-dashed p-8 text-center" style={{ borderColor: 'var(--border)' }}>
              <div className="mb-3 text-4xl">🎬</div>
              <p className="mb-2 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Анимации доступны при запуске backend-сервера</p>
              <p className="text-xs font-mono px-4 py-2 rounded-lg inline-block" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>docker compose up</p>
              <p className="mt-3 text-xs" style={{ color: 'var(--text-muted)' }}>После запуска здесь появятся 8 готовых анимаций: производная, интеграл, Пифагор и другие</p>
            </div>
          ) : <div className="grid grid-cols-2 gap-3">
            {scenes.map(scene => (
              <div key={scene.id} className="rounded-lg border p-3 transition hover:border-blue-400 hover:shadow-md" style={{ borderColor: 'var(--border)' }}>
                <div className="mb-1 text-2xl">{scene.icon}</div>
                <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{scene.title}</div>
                <div className="mb-2 text-xs" style={{ color: 'var(--text-muted)' }}>{scene.description}</div>

                {results[scene.id] ? (
                  <div>
                    <img src={results[scene.id]} alt={scene.title} className="mb-2 w-full rounded border" />
                    <button className="w-full rounded bg-green-500 py-1.5 text-xs text-white hover:bg-green-600"
                      onClick={() => { onInsertGif(results[scene.id], 320, 240); onClose() }}>
                      Вставить на доску
                    </button>
                  </div>
                ) : (
                  <button
                    className="rounded bg-blue-500 px-3 py-1.5 text-xs text-white hover:bg-blue-600 disabled:opacity-50"
                    disabled={rendering === scene.id}
                    onClick={() => handleRender(scene.id)}
                  >
                    {rendering === scene.id ? 'Рендер...' : 'Создать GIF'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'custom' && (
          <div className="space-y-3">
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>LaTeX формулы (каждая на новой строке):</p>
            <textarea
              className="h-32 w-full rounded-lg border-0 bg-gray-900 p-3 font-mono text-sm text-green-400 focus:ring-2 focus:ring-blue-400"
              placeholder={"x^2 + 5x + 6 = 0\nD = 25 - 24 = 1\nx_1 = -2, x_2 = -3"}
              value={customLatex}
              onChange={e => setCustomLatex(e.target.value)}
              onKeyDown={e => e.stopPropagation()}
            />
            <div className="flex items-center gap-2">
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Анимация:</span>
              <select value={animType} onChange={e => setAnimType(e.target.value)}
                className="rounded border px-2 py-1 text-sm"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}>
                <option value="write">Написание</option>
                <option value="fadein">Появление</option>
                <option value="grow">Из центра</option>
              </select>
              <button
                className="ml-auto rounded bg-blue-500 px-4 py-1.5 text-sm text-white hover:bg-blue-600 disabled:opacity-50"
                disabled={customRendering || !customLatex.trim()}
                onClick={handleCustomRender}
              >
                {customRendering ? 'Рендер...' : 'Создать GIF'}
              </button>
            </div>
            {customResult && (
              <div>
                <img src={customResult} alt="Custom animation" className="w-full rounded border" />
                <button className="mt-2 w-full rounded bg-green-500 py-2 text-sm text-white hover:bg-green-600"
                  onClick={() => { onInsertGif(customResult!, 320, 240); onClose() }}>
                  Вставить на доску
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
