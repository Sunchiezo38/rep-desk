import { useEffect } from 'react'
import type { BoardState } from '../board/BoardState'
import { analyzeLessonQuality, getScoreLabel } from '../board/analytics/BoardAnalyzer'

function ScoreBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="mb-2">
      <div className="flex items-center justify-between text-xs">
        <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
        <span className="font-medium" style={{ color }}>{value}</span>
      </div>
      <div className="mt-0.5 h-2 rounded-full bg-gray-200">
        <div className="h-2 rounded-full transition-all" style={{ width: `${value}%`, backgroundColor: color }} />
      </div>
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

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="w-[400px] rounded-xl bg-white p-6 shadow-2xl max-h-[80vh] overflow-y-auto" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onClick={e => e.stopPropagation()}>
        <h2 className="mb-4 text-lg font-bold">Lesson Quality Score</h2>

        {/* Main score */}
        <div className="mb-5 flex items-center justify-center">
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full" style={{ border: `4px solid ${color}` }}>
            <span className="text-3xl font-bold" style={{ color }}>{score.total}</span>
          </div>
          <div className="ml-4">
            <div className="text-xl font-semibold" style={{ color }}>{label}</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{score.details.pageCount} pages used</div>
          </div>
        </div>

        {/* Breakdown */}
        <ScoreBar label="Completeness" value={score.completeness} color="#3b82f6" />
        <ScoreBar label="Structure" value={score.structure} color="#8b5cf6" />
        <ScoreBar label="Engagement" value={score.engagement} color="#f59e0b" />

        {/* Details */}
        <div className="mt-4 grid grid-cols-2 gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          <div>{score.details.strokeCount} strokes</div>
          <div>{score.details.textCount} texts</div>
          <div>{score.details.formulaCount} formulas</div>
          <div>{score.details.shapeCount} shapes</div>
          <div>{score.details.hasImages ? '✓ Images' : '✗ No images'}</div>
          <div>{score.details.hasAnnotations ? '✓ Annotations' : '✗ No annotations'}</div>
        </div>

        {/* Actions */}
        <div className="mt-5 flex gap-2">
          <button className="flex-1 rounded-lg border py-2 text-sm" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }} onClick={onClose}>
            Continue editing
          </button>
          <button className="flex-1 rounded-lg bg-red-500 py-2 text-sm font-medium text-white hover:bg-red-600" onClick={onEndLesson}>
            End lesson
          </button>
        </div>
      </div>
    </div>
  )
}
