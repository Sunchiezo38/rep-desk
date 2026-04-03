import { useEffect } from 'react'
import type { BoardState } from '../board/BoardState'
import { analyzeLessonQuality, getScoreLabel } from '../board/analytics/BoardAnalyzer'

function ScoreBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between text-xs mb-1">
        <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
        <span className="font-semibold" style={{ color }}>{value}%</span>
      </div>
      <div className="h-2.5 rounded-full" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
        <div className="h-2.5 rounded-full transition-all duration-700" style={{ width: `${value}%`, backgroundColor: color }} />
      </div>
    </div>
  )
}

function StatCard({ icon, value, label }: { icon: string; value: string | number; label: string }) {
  return (
    <div className="flex flex-col items-center rounded-lg p-2.5" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      <span className="text-lg mb-0.5">{icon}</span>
      <span className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>{value}</span>
      <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{label}</span>
    </div>
  )
}

export function LessonEndSummary({
  boardState,
  onClose,
  onEndLesson,
}: {
  boardState: BoardState
  onClose: () => void
  onEndLesson: () => void
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const score = analyzeLessonQuality(boardState)
  const { label, color } = getScoreLabel(score.total)

  // Enhanced label mapping
  const enhancedLabel = score.total >= 90 ? '\u0412\u0435\u043B\u0438\u043A\u043E\u043B\u0435\u043F\u043D\u043E' : score.total >= 70 ? '\u041E\u0442\u043B\u0438\u0447\u043D\u043E' : score.total >= 40 ? '\u0425\u043E\u0440\u043E\u0448\u043E' : '\u041D\u0430\u0447\u0430\u043B\u043E'
  const displayLabel = score.total >= 70 ? enhancedLabel : label

  // Calculate circumference for SVG ring
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (score.total / 100) * circumference

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-[420px] rounded-2xl p-6 shadow-2xl max-h-[85vh] overflow-y-auto" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onClick={e => e.stopPropagation()}>
        <h2 className="mb-1 text-lg font-bold text-center">{'\u041E\u0446\u0435\u043D\u043A\u0430 \u0443\u0440\u043E\u043A\u0430'}</h2>
        <p className="mb-5 text-xs text-center" style={{ color: 'var(--text-muted)' }}>{score.details.pageCount} {'\u0441\u0442\u0440.'} {'\u00B7'} {score.details.strokeCount + score.details.textCount + score.details.formulaCount + score.details.shapeCount} {'\u043E\u0431\u044A\u0435\u043A\u0442\u043E\u0432'}</p>

        {/* Main score circle with SVG ring */}
        <div className="mb-6 flex flex-col items-center">
          <div className="relative flex h-32 w-32 items-center justify-center">
            <svg className="absolute inset-0" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r={radius} fill="none" stroke="var(--bg-tertiary)" strokeWidth="8" />
              <circle cx="60" cy="60" r={radius} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
                strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
                style={{ transform: 'rotate(-90deg)', transformOrigin: 'center', transition: 'stroke-dashoffset 1s ease-out' }}
              />
            </svg>
            <div className="flex flex-col items-center">
              <span className="text-4xl font-bold" style={{ color }}>{score.total}</span>
              <span className="text-xs font-medium mt-0.5" style={{ color }}>{displayLabel}</span>
            </div>
          </div>
        </div>

        {/* Progress bars */}
        <div className="mb-5">
          <ScoreBar label={'\u041F\u043E\u043B\u043D\u043E\u0442\u0430'} value={score.completeness} color="#3b82f6" />
          <ScoreBar label={'\u0421\u0442\u0440\u0443\u043A\u0442\u0443\u0440\u0430'} value={score.structure} color="#8b5cf6" />
          <ScoreBar label={'\u0412\u043E\u0432\u043B\u0435\u0447\u0451\u043D\u043D\u043E\u0441\u0442\u044C'} value={score.engagement} color="#f59e0b" />
        </div>

        {/* Stat cards row */}
        <div className="mb-5 grid grid-cols-4 gap-2">
          <StatCard icon={'\u270F\uFE0F'} value={score.details.strokeCount} label={'\u0428\u0442\u0440\u0438\u0445\u043E\u0432'} />
          <StatCard icon={'\uD83D\uDCDD'} value={score.details.textCount} label={'\u0422\u0435\u043A\u0441\u0442\u043E\u0432'} />
          <StatCard icon={'\uD83D\uDCD0'} value={score.details.formulaCount} label={'\u0424\u043E\u0440\u043C\u0443\u043B'} />
          <StatCard icon={'\u25B3'} value={score.details.shapeCount} label={'\u0424\u0438\u0433\u0443\u0440'} />
        </div>

        {/* Details badges */}
        <div className="mb-5 flex flex-wrap gap-1.5 justify-center">
          {score.details.hasImages && (
            <span className="rounded-full px-2.5 py-0.5 text-[10px] font-medium" style={{ backgroundColor: 'color-mix(in srgb, #22c55e 15%, transparent)', color: '#16a34a' }}>{'\u2713 \u0418\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F'}</span>
          )}
          {score.details.hasAnnotations && (
            <span className="rounded-full px-2.5 py-0.5 text-[10px] font-medium" style={{ backgroundColor: 'color-mix(in srgb, #22c55e 15%, transparent)', color: '#16a34a' }}>{'\u2713 \u041F\u043E\u043C\u0435\u0442\u043A\u0438'}</span>
          )}
          {!score.details.hasImages && (
            <span className="rounded-full px-2.5 py-0.5 text-[10px] font-medium" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-muted)' }}>{'\u2717 \u041D\u0435\u0442 \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0439'}</span>
          )}
          {!score.details.hasAnnotations && (
            <span className="rounded-full px-2.5 py-0.5 text-[10px] font-medium" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-muted)' }}>{'\u2717 \u041D\u0435\u0442 \u043F\u043E\u043C\u0435\u0442\u043E\u043A'}</span>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button className="flex-1 rounded-xl border py-2.5 text-sm font-medium transition-colors hover:bg-[var(--bg-hover)]" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }} onClick={onClose}>
            {'\u041F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C'}
          </button>
          <button className="flex-1 rounded-xl bg-red-500 py-2.5 text-sm font-medium text-white hover:bg-red-600 transition-colors" onClick={onEndLesson}>
            {'\u0417\u0430\u0432\u0435\u0440\u0448\u0438\u0442\u044C \u0443\u0440\u043E\u043A'}
          </button>
        </div>
      </div>
    </div>
  )
}
