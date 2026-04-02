import { useState, useEffect, useRef, useCallback } from 'react'
import katex from 'katex'

// ── Types ──

export interface AnimationStep {
  latex: string
  label?: string
  delay?: number // ms before showing this step (default uses config.speed)
}

export interface MathAnimationConfig {
  id: string
  steps: AnimationStep[]
  x: number
  y: number
  speed: number // ms per step
}

// ── CSS injection ──

function useAnimationStyles() {
  useEffect(() => {
    if (document.getElementById('math-animation-styles')) return
    const style = document.createElement('style')
    style.id = 'math-animation-styles'
    style.textContent = `
      @keyframes mathStepFadeIn {
        from { opacity: 0; transform: translateY(-8px); }
        to { opacity: 1; transform: translateY(0); }
      }
    `
    document.head.appendChild(style)
  }, [])
}

// ── Player (renders on the board) ──

export function MathAnimationPlayer({
  config,
  scale,
  onComplete,
}: {
  config: MathAnimationConfig
  scale: number
  onComplete?: () => void
}) {
  const [visibleSteps, setVisibleSteps] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useAnimationStyles()

  useEffect(() => {
    if (!isPlaying || visibleSteps >= config.steps.length) {
      if (visibleSteps >= config.steps.length) onCompleteRef.current?.()
      return
    }
    const delay = config.steps[visibleSteps]?.delay ?? config.speed
    timerRef.current = setTimeout(() => {
      setVisibleSteps(v => v + 1)
    }, delay)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [visibleSteps, isPlaying, config])

  const togglePlay = () => setIsPlaying(p => !p)
  const reset = () => {
    setVisibleSteps(0)
    setIsPlaying(true)
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: config.x * scale,
        top: config.y * scale,
        zIndex: 10,
        pointerEvents: 'auto',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 * scale }}>
        {config.steps.slice(0, visibleSteps).map((step, i) => {
          let html = ''
          try {
            html = katex.renderToString(step.latex, { throwOnError: false, displayMode: true })
          } catch {
            html = `<code>${step.latex}</code>`
          }
          return (
            <div
              key={i}
              style={{
                opacity: 0,
                animation: 'mathStepFadeIn 0.4s ease-out forwards',
                animationDelay: '0ms',
                fontSize: 18 * scale,
                padding: `${2 * scale}px ${6 * scale}px`,
              }}
            >
              {step.label && (
                <div style={{ fontSize: 11 * scale, color: 'var(--text-muted)', marginBottom: 2 * scale }}>
                  {step.label}
                </div>
              )}
              <div dangerouslySetInnerHTML={{ __html: html }} />
            </div>
          )
        })}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 4, marginTop: 8 * scale, alignItems: 'center' }}>
        <button
          style={{
            fontSize: 11 * scale,
            padding: '2px 8px',
            borderRadius: 4,
            border: '1px solid var(--border)',
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            cursor: 'pointer',
          }}
          onClick={togglePlay}
        >
          {isPlaying ? '\u23F8' : '\u25B6'}
        </button>
        <button
          style={{
            fontSize: 11 * scale,
            padding: '2px 8px',
            borderRadius: 4,
            border: '1px solid var(--border)',
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            cursor: 'pointer',
          }}
          onClick={reset}
        >
          \u21BA
        </button>
        <span style={{ fontSize: 10 * scale, color: 'var(--text-muted)', lineHeight: '20px' }}>
          {visibleSteps}/{config.steps.length}
        </span>
      </div>
    </div>
  )
}

// ── Parsing helpers ──

const DEFAULT_EXAMPLE =
  'Дано: x^2 - 5x + 6 = 0\nD: D = (-5)^2 - 4 \\cdot 1 \\cdot 6\nD: D = 25 - 24 = 1\nx_1: x_1 = \\frac{5 + 1}{2} = 3\nx_2: x_2 = \\frac{5 - 1}{2} = 2'

function parseSteps(text: string): AnimationStep[] {
  return text
    .split('\n')
    .filter(line => line.trim())
    .map(line => {
      // Format: "label: latex" or just "latex"
      // Only treat as label:content if the colon is early, to avoid splitting
      // lines that contain LaTeX colons (like \begin{cases}).
      const colonIdx = line.indexOf(':')
      if (colonIdx > 0 && colonIdx < 30 && !line.slice(0, colonIdx).includes('\\')) {
        return {
          latex: line.slice(colonIdx + 1).trim(),
          label: line.slice(0, colonIdx).trim(),
        }
      }
      return { latex: line.trim() }
    })
}

// ── Modal (create/edit animation) ──

export function MathAnimationModal({
  onClose,
  onCreate,
}: {
  onClose: () => void
  onCreate: (steps: AnimationStep[], speed: number) => void
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const [stepsText, setStepsText] = useState(DEFAULT_EXAMPLE)
  const [speed, setSpeed] = useState(1500)
  const [previewSteps, setPreviewSteps] = useState<AnimationStep[]>([])
  const [previewVisible, setPreviewVisible] = useState(0)
  const previewTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useAnimationStyles()

  // Advance preview one step at a time
  useEffect(() => {
    if (previewSteps.length === 0 || previewVisible >= previewSteps.length) return
    const delay = previewSteps[previewVisible]?.delay ?? speed
    previewTimerRef.current = setTimeout(() => {
      setPreviewVisible(v => v + 1)
    }, delay)
    return () => {
      if (previewTimerRef.current) clearTimeout(previewTimerRef.current)
    }
  }, [previewSteps, previewVisible, speed])

  const handlePreview = useCallback(() => {
    setPreviewVisible(0)
    setPreviewSteps(parseSteps(stepsText))
  }, [stepsText])

  const handleCreate = () => {
    const steps = parseSteps(stepsText)
    if (steps.length > 0) onCreate(steps, speed)
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40"
      onPointerDown={e => {
        e.stopPropagation()
        if (e.target === e.currentTarget) onClose()
      }}
      onKeyDown={e => e.stopPropagation()}
    >
      <div
        className="w-[520px] max-h-[90vh] overflow-y-auto rounded-xl p-6 shadow-2xl"
        style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
        onPointerDown={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            Пошаговая анимация формулы
          </h2>
          <button
            className="text-lg leading-none hover:opacity-70"
            style={{ color: 'var(--text-muted)' }}
            onClick={onClose}
          >
            &times;
          </button>
        </div>

        {/* Steps textarea */}
        <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
          Шаги анимации (каждая строка — шаг)
        </label>
        <p className="mb-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
          Каждая строка — шаг анимации. Формат: <code className="rounded px-1 py-0.5 text-[10px]" style={{ backgroundColor: 'var(--bg-tertiary, var(--bg-input))' }}>метка: формула</code>
        </p>
        <textarea
          className="mb-4 w-full rounded-lg border p-3 font-mono text-sm leading-relaxed focus:outline-none"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--bg-input)',
            color: 'var(--text-primary)',
          }}
          rows={6}
          value={stepsText}
          onChange={e => setStepsText(e.target.value)}
          placeholder="x^2 - 5x + 6 = 0"
          onKeyDown={e => e.stopPropagation()}
        />

        {/* Speed slider */}
        <div className="mb-4 flex items-center gap-3">
          <label className="shrink-0 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Скорость:
          </label>
          <input
            type="range"
            min={500}
            max={3000}
            step={100}
            value={speed}
            onChange={e => setSpeed(Number(e.target.value))}
            className="flex-1 accent-blue-500"
          />
          <span className="w-14 text-right text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
            {speed} мс
          </span>
        </div>

        {/* Preview area */}
        {previewSteps.length > 0 && (
          <div
            className="mb-4 rounded-lg border p-4"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg-input)',
              minHeight: 80,
            }}
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Предпросмотр
              </span>
              <span className="text-[10px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
                {previewVisible}/{previewSteps.length}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {previewSteps.slice(0, previewVisible).map((step, i) => {
                let html = ''
                try {
                  html = katex.renderToString(step.latex, { throwOnError: false, displayMode: true })
                } catch {
                  html = `<code>${step.latex}</code>`
                }
                return (
                  <div
                    key={i}
                    style={{
                      opacity: 0,
                      animation: 'mathStepFadeIn 0.4s ease-out forwards',
                      fontSize: 16,
                    }}
                  >
                    {step.label && (
                      <div className="text-[11px] mb-0.5" style={{ color: 'var(--text-muted)' }}>
                        {step.label}
                      </div>
                    )}
                    <div dangerouslySetInnerHTML={{ __html: html }} />
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-2">
          <button
            className="rounded-lg px-4 py-2 text-sm font-medium transition hover:opacity-80"
            style={{
              backgroundColor: 'var(--bg-hover, #f3f4f6)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
            }}
            onClick={handlePreview}
          >
            Предпросмотр
          </button>
          <button
            className="flex-1 rounded-lg bg-blue-500 py-2 text-sm font-medium text-white transition hover:bg-blue-600 disabled:opacity-40"
            disabled={!stepsText.trim()}
            onClick={handleCreate}
          >
            Создать
          </button>
          <button
            className="rounded-lg px-4 py-2 text-sm transition hover:opacity-70"
            style={{ color: 'var(--text-secondary)' }}
            onClick={onClose}
          >
            Отмена
          </button>
        </div>
      </div>
    </div>
  )
}
