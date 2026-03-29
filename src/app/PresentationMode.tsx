import { useCallback, useEffect, useState } from 'react'

export function usePresentationMode() {
  const [active, setActive] = useState(false)

  const enter = useCallback(() => {
    document.documentElement.requestFullscreen?.()
    setActive(true)
  }, [])

  const exit = useCallback(() => {
    document.exitFullscreen?.()
    setActive(false)
  }, [])

  useEffect(() => {
    const handler = () => {
      if (!document.fullscreenElement) setActive(false)
    }
    document.addEventListener('fullscreenchange', handler)
    return () => document.removeEventListener('fullscreenchange', handler)
  }, [])

  useEffect(() => {
    if (!active) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') exit()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [active, exit])

  return { active, enter, exit }
}

export function PresentationControls({
  currentPage,
  totalPages,
  onPrev,
  onNext,
  onExit,
  elapsed,
}: {
  currentPage: number
  totalPages: number
  onPrev: () => void
  onNext: () => void
  onExit: () => void
  elapsed: number
}) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const show = () => { setVisible(true); clearTimeout(timer); timer = setTimeout(() => setVisible(false), 3000) }
    window.addEventListener('mousemove', show)
    timer = setTimeout(() => setVisible(false), 3000)
    return () => { window.removeEventListener('mousemove', show); clearTimeout(timer) }
  }, [])

  const min = String(Math.floor(elapsed / 60)).padStart(2, '0')
  const sec = String(elapsed % 60).padStart(2, '0')

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-[300] flex items-center justify-center gap-4 bg-black/70 py-2 transition-opacity ${visible ? 'opacity-100' : 'opacity-0'}`}
    >
      <button className="rounded px-3 py-1 text-sm text-white hover:bg-white/20" onClick={onPrev}>&larr;</button>
      <span className="text-sm text-white">{currentPage} / {totalPages}</span>
      <button className="rounded px-3 py-1 text-sm text-white hover:bg-white/20" onClick={onNext}>&rarr;</button>
      <span className="ml-4 text-xs tabular-nums text-gray-400">{min}:{sec}</span>
      <button className="ml-4 rounded border border-white/30 px-3 py-1 text-xs text-white hover:bg-white/20" onClick={onExit}>
        Выход
      </button>
    </div>
  )
}
