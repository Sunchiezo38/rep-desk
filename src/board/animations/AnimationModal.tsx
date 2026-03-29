import { useRef, useState, useEffect } from 'react'
import { ALL_SCENES } from './scenes'
import { AnimationPlayer } from './AnimationEngine'

export function AnimationModal({ onClose }: { onClose: () => void }) {
  const [selectedId, setSelectedId] = useState(ALL_SCENES[0].id)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const playerRef = useRef<AnimationPlayer | null>(null)

  const scene = ALL_SCENES.find(s => s.id === selectedId)!

  useEffect(() => {
    if (!canvasRef.current) return
    playerRef.current?.destroy()
    const player = new AnimationPlayer(canvasRef.current, scene, () => {
      setProgress(player.getProgress())
      if (!player.isPlaying()) setPlaying(false)
    })
    playerRef.current = player
    player.renderAt(0)
    setPlaying(false)
    setProgress(0)
    return () => player.destroy()
  }, [scene])

  const handlePlayPause = () => {
    const player = playerRef.current
    if (!player) return
    if (playing) {
      player.pause()
      setPlaying(false)
    } else {
      player.play()
      setPlaying(true)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="w-[700px] rounded-xl bg-white p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-800">Математические анимации</h2>
          <button className="text-gray-400 hover:text-gray-600" onClick={onClose}>&times;</button>
        </div>

        {/* Scene selector */}
        <div className="mb-4 flex flex-wrap gap-1.5">
          {ALL_SCENES.map(s => (
            <button
              key={s.id}
              className={`rounded-lg px-3 py-1.5 text-xs transition ${
                selectedId === s.id ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
              onClick={() => setSelectedId(s.id)}
            >
              {s.name}
            </button>
          ))}
        </div>

        {/* Canvas */}
        <div className="mb-3 overflow-hidden rounded-lg border border-gray-200">
          <canvas ref={canvasRef} width={660} height={440} style={{ width: '100%', height: 'auto' }} />
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500 text-white hover:bg-blue-600"
            onClick={handlePlayPause}
          >
            {playing ? '⏸' : '▶'}
          </button>

          <div className="relative flex-1 h-1.5 rounded-full bg-gray-200 cursor-pointer" onClick={e => {
            const rect = e.currentTarget.getBoundingClientRect()
            const t = (e.clientX - rect.left) / rect.width
            playerRef.current?.renderAt(t)
            setProgress(t)
          }}>
            <div className="absolute left-0 top-0 h-full rounded-full bg-blue-500" style={{ width: `${progress * 100}%` }} />
          </div>

          <span className="text-xs tabular-nums text-gray-500">
            {Math.round(progress * scene.duration)}s / {scene.duration}s
          </span>
        </div>

        <p className="mt-3 text-xs text-gray-400">{scene.description}</p>
      </div>
    </div>
  )
}
