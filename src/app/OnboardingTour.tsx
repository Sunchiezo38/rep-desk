import { useState, useEffect, useCallback } from 'react'

interface TourStep {
  targetSelector: string
  title: string
  text: string
  position?: 'right' | 'bottom' | 'left' | 'top'
}

const TOUR_STEPS: TourStep[] = [
  { targetSelector: '.toolbar-pen, [title*="Карандаш"]', title: 'Карандаш', text: 'Выберите карандаш (B) и рисуйте на доске как в тетради.', position: 'right' },
  { targetSelector: '.toolbar-text, [title*="Текст"]', title: 'Текст', text: 'Нажмите T и кликните на доске для вставки текста.', position: 'right' },
  { targetSelector: '.toolbar-latex, [title*="LaTeX"]', title: 'Формулы', text: 'Нажмите F для ввода математических формул в LaTeX.', position: 'right' },
  { targetSelector: '[title*="Линия"], [title*="Стрелка"]', title: 'Фигуры', text: 'Рисуйте линии, стрелки, круги и прямоугольники.', position: 'right' },
  { targetSelector: '[data-board-container]', title: 'Доска', text: 'Это ваша рабочая область. Space + drag — прокрутка, Ctrl+Scroll — масштаб.', position: 'top' },
  { targetSelector: '[title*="Экспорт"]', title: 'Экспорт', text: 'Скачайте результат как PNG с умной обрезкой по содержимому.', position: 'left' },
  { targetSelector: '[title*="Сохранить"]', title: 'Сохранение', text: 'Доска автосохраняется каждые 2 секунды. Ctrl+S — ручное сохранение.', position: 'bottom' },
]

export function OnboardingTour({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0)
  const [rect, setRect] = useState<DOMRect | null>(null)

  const currentStep = TOUR_STEPS[step]

  useEffect(() => {
    if (!currentStep) return
    const el = document.querySelector(currentStep.targetSelector)
    if (el) {
      setRect(el.getBoundingClientRect())
    } else {
      // Skip this step if element not found
      if (step < TOUR_STEPS.length - 1) setStep(s => s + 1)
      else onComplete()
    }
  }, [step, currentStep, onComplete])

  const handleNext = useCallback(() => {
    if (step >= TOUR_STEPS.length - 1) {
      localStorage.setItem('tour_done', 'true')
      onComplete()
    } else {
      setStep(s => s + 1)
    }
  }, [step, onComplete])

  const handleSkip = useCallback(() => {
    localStorage.setItem('tour_done', 'true')
    onComplete()
  }, [onComplete])

  if (!currentStep || !rect) return null

  // Calculate tooltip position
  const pos = currentStep.position || 'right'
  let tooltipStyle: React.CSSProperties = {}
  const pad = 16
  if (pos === 'right') tooltipStyle = { left: rect.right + pad, top: rect.top }
  else if (pos === 'left') tooltipStyle = { right: window.innerWidth - rect.left + pad, top: rect.top }
  else if (pos === 'bottom') tooltipStyle = { left: rect.left, top: rect.bottom + pad }
  else if (pos === 'top') tooltipStyle = { left: rect.left, bottom: window.innerHeight - rect.top + pad }

  return (
    <div className="fixed inset-0 z-[300]">
      {/* Overlay with hole */}
      <svg className="absolute inset-0" width="100%" height="100%">
        <defs>
          <mask id="tour-mask">
            <rect width="100%" height="100%" fill="white" />
            <rect
              x={rect.left - 6} y={rect.top - 6}
              width={rect.width + 12} height={rect.height + 12}
              rx={8} fill="black"
            />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="rgba(0,0,0,0.55)" mask="url(#tour-mask)" />
      </svg>

      {/* Spotlight border */}
      <div
        className="absolute rounded-lg ring-2 ring-blue-400 ring-offset-2"
        style={{ left: rect.left - 6, top: rect.top - 6, width: rect.width + 12, height: rect.height + 12, pointerEvents: 'none' }}
      />

      {/* Tooltip */}
      <div
        className="absolute z-[301] w-[280px] rounded-xl p-4 shadow-2xl"
        style={{ ...tooltipStyle, backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
      >
        <div className="mb-1 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{currentStep.title}</div>
        <p className="mb-3 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{currentStep.text}</p>
        <div className="flex items-center justify-between">
          <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{step + 1} / {TOUR_STEPS.length}</span>
          <div className="flex gap-2">
            <button className="text-xs hover:opacity-80" style={{ color: 'var(--text-muted)' }} onClick={handleSkip}>Пропустить</button>
            <button className="rounded bg-blue-500 px-3 py-1 text-xs font-medium text-white hover:bg-blue-600" onClick={handleNext}>
              {step === TOUR_STEPS.length - 1 ? 'Готово!' : 'Далее →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function isTourNeeded(): boolean {
  return localStorage.getItem('tour_done') !== 'true'
}
