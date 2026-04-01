import { useMemo } from 'react'

interface ChartLesson {
  id: string
  title: string
  createdAt: string | Date
  status?: string
}

/* ------------------------------------------------------------------ */
/*  WeeklyLessonsChart – SVG bar chart, lessons per week (last 4 wk)  */
/* ------------------------------------------------------------------ */

function WeeklyLessonsChart({ lessons }: { lessons: ChartLesson[] }) {
  const weeks = useMemo(() => {
    const now = Date.now()
    const msPerWeek = 7 * 24 * 60 * 60 * 1000
    const counts = [0, 0, 0, 0] // [oldest .. newest]

    for (const l of lessons) {
      const ts = typeof l.createdAt === 'string' ? new Date(l.createdAt).getTime() : l.createdAt.getTime()
      const age = now - ts
      if (age < msPerWeek) counts[3]++
      else if (age < msPerWeek * 2) counts[2]++
      else if (age < msPerWeek * 3) counts[1]++
      else if (age < msPerWeek * 4) counts[0]++
    }
    return counts
  }, [lessons])

  const max = Math.max(...weeks, 1)
  const barW = 36
  const gap = 20
  const chartH = 100
  const svgW = weeks.length * (barW + gap) - gap + 20
  const labels = ['Нед 1', 'Нед 2', 'Нед 3', 'Нед 4']

  return (
    <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow)' }}>
      <h3 className="mb-3 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Уроков за неделю</h3>
      <svg width={svgW} height={chartH + 28} viewBox={`0 0 ${svgW} ${chartH + 28}`} className="mx-auto block">
        {weeks.map((count, i) => {
          const h = (count / max) * chartH
          const x = 10 + i * (barW + gap)
          const y = chartH - h
          return (
            <g key={i}>
              <rect x={x} y={y} width={barW} height={h} rx={6} ry={6} fill="#3b82f6" opacity={0.85} />
              {count > 0 && (
                <text x={x + barW / 2} y={y - 4} textAnchor="middle" fontSize={11} fill="var(--text-muted)">{count}</text>
              )}
              <text x={x + barW / 2} y={chartH + 16} textAnchor="middle" fontSize={10} fill="var(--text-muted)">{labels[i]}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  ActivityHeatmap – 12 wk x 7 d grid (GitHub-style)                 */
/* ------------------------------------------------------------------ */

const HEATMAP_COLORS = ['#ebedf0', '#9be9a8', '#40c463', '#216e39']

function heatColor(count: number): string {
  if (count === 0) return HEATMAP_COLORS[0]
  if (count === 1) return HEATMAP_COLORS[1]
  if (count <= 3) return HEATMAP_COLORS[2]
  return HEATMAP_COLORS[3]
}

function ActivityHeatmap({ lessons }: { lessons: ChartLesson[] }) {
  const { grid, dateLabels } = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const dayMs = 24 * 60 * 60 * 1000

    // Build date -> count map
    const counts = new Map<string, number>()
    for (const l of lessons) {
      const d = new Date(typeof l.createdAt === 'string' ? l.createdAt : l.createdAt)
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }

    // 12 weeks x 7 days
    const totalDays = 12 * 7
    const startDate = new Date(today.getTime() - (totalDays - 1) * dayMs)
    const grid: Array<{ count: number; date: string }> = []

    for (let i = 0; i < totalDays; i++) {
      const d = new Date(startDate.getTime() + i * dayMs)
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
      grid.push({
        count: counts.get(key) ?? 0,
        date: d.toLocaleDateString('ru', { day: 'numeric', month: 'short' }),
      })
    }

    // Week column labels (first date of each week column)
    const dateLabels: string[] = []
    for (let w = 0; w < 12; w++) {
      const d = new Date(startDate.getTime() + w * 7 * dayMs)
      dateLabels.push(d.toLocaleDateString('ru', { day: 'numeric', month: 'short' }))
    }

    return { grid, dateLabels }
  }, [lessons])

  const cellSize = 12
  const cellGap = 3
  const dayLabelsWidth = 24
  const dayNames = ['Пн', '', 'Ср', '', 'Пт', '', '']

  return (
    <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow)' }}>
      <h3 className="mb-3 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Активность</h3>
      <svg
        width={dayLabelsWidth + 12 * (cellSize + cellGap)}
        height={7 * (cellSize + cellGap) + 4}
        className="mx-auto block"
      >
        {/* Day labels */}
        {dayNames.map((name, d) =>
          name ? (
            <text key={d} x={0} y={d * (cellSize + cellGap) + cellSize - 1} fontSize={9} fill="var(--text-muted)">{name}</text>
          ) : null,
        )}

        {/* Cells: column = week, row = day-of-week */}
        {grid.map((cell, idx) => {
          const week = Math.floor(idx / 7)
          const day = idx % 7
          const x = dayLabelsWidth + week * (cellSize + cellGap)
          const y = day * (cellSize + cellGap)
          return (
            <rect key={idx} x={x} y={y} width={cellSize} height={cellSize} rx={2} fill={heatColor(cell.count)}>
              <title>{`${cell.date}: ${cell.count} урок(ов)`}</title>
            </rect>
          )
        })}
      </svg>
      <div className="mt-2 flex items-center justify-end gap-1 text-[10px]" style={{ color: 'var(--text-muted)' }}>
        <span>Меньше</span>
        {HEATMAP_COLORS.map((c, i) => (
          <span key={i} style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, backgroundColor: c }} />
        ))}
        <span>Больше</span>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  TopTopicsChart – horizontal bar chart, top 5 topics               */
/* ------------------------------------------------------------------ */

/** Extract a topic keyword from a lesson title */
function extractTopic(title: string): string {
  // Remove common prefixes and just use the meaningful part
  const cleaned = title
    .replace(/^урок[\s:]*#?\d*\s*/i, '')
    .replace(/^\d{1,2}[./]\d{1,2}[./]?\d{0,4}\s*/, '')
    .trim()
  return cleaned || title
}

function TopTopicsChart({ lessons }: { lessons: ChartLesson[] }) {
  const topTopics = useMemo(() => {
    const freq = new Map<string, number>()
    for (const l of lessons) {
      if (!l.title) continue
      const topic = extractTopic(l.title)
      if (topic.length < 2) continue
      freq.set(topic, (freq.get(topic) ?? 0) + 1)
    }
    return [...freq.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
  }, [lessons])

  const max = topTopics.length > 0 ? topTopics[0][1] : 1
  const barH = 22
  const gap = 8
  const svgH = topTopics.length * (barH + gap)

  return (
    <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow)' }}>
      <h3 className="mb-3 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Популярные темы</h3>
      {topTopics.length === 0 ? (
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Нет данных</p>
      ) : (
        <svg width="100%" height={svgH} viewBox={`0 0 260 ${svgH}`} preserveAspectRatio="xMinYMin meet">
          {topTopics.map(([topic, count], i) => {
            const y = i * (barH + gap)
            const barWidth = (count / max) * 160
            return (
              <g key={topic}>
                <rect x={90} y={y} width={barWidth} height={barH} rx={4}
                  fill="url(#blueGrad)" opacity={0.9} />
                <text x={86} y={y + barH / 2 + 4} textAnchor="end" fontSize={10} fill="var(--text-secondary)">
                  {topic.length > 14 ? topic.slice(0, 13) + '\u2026' : topic}
                </text>
                <text x={90 + barWidth + 6} y={y + barH / 2 + 4} fontSize={10} fill="var(--text-muted)">{count}</text>
              </g>
            )
          })}
          <defs>
            <linearGradient id="blueGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#60a5fa" />
            </linearGradient>
          </defs>
        </svg>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Combined section                                                   */
/* ------------------------------------------------------------------ */

export function DashboardChartsSection({ lessons }: { lessons: ChartLesson[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <WeeklyLessonsChart lessons={lessons} />
      <ActivityHeatmap lessons={lessons} />
      <TopTopicsChart lessons={lessons} />
    </div>
  )
}

export { WeeklyLessonsChart, ActivityHeatmap, TopTopicsChart }
export type { ChartLesson }
