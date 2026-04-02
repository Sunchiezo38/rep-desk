export function SVGLineChart({ data, width, height, lineColor = '#3b82f6' }: {
  data: Array<{ label: string; value: number }>
  width: number; height: number; lineColor?: string
}) {
  const pad = { top: 20, right: 20, bottom: 30, left: 40 }
  const cW = width - pad.left - pad.right
  const cH = height - pad.top - pad.bottom
  const max = Math.max(...data.map(d => d.value), 1)

  const points = data.map((d, i) => ({
    x: pad.left + (i / Math.max(data.length - 1, 1)) * cW,
    y: pad.top + cH - (d.value / max) * cH,
  }))
  const polyline = points.map(p => `${p.x},${p.y}`).join(' ')
  const areaPath = `M${pad.left},${pad.top + cH} ${points.map(p => `L${p.x},${p.y}`).join(' ')} L${pad.left + cW},${pad.top + cH} Z`

  return (
    <svg width={width} height={height} className="rounded-lg border" style={{ backgroundColor: 'var(--bg-card)' }}>
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={lineColor} stopOpacity={0.2} />
          <stop offset="100%" stopColor={lineColor} stopOpacity={0} />
        </linearGradient>
      </defs>
      {[0, 0.5, 1].map(p => (
        <g key={p}>
          <line x1={pad.left} y1={pad.top + cH * (1 - p)} x2={pad.left + cW} y2={pad.top + cH * (1 - p)} stroke="#f1f5f9" />
          <text x={pad.left - 8} y={pad.top + cH * (1 - p) + 4} textAnchor="end" fontSize={10} fill="#94a3b8">{Math.round(max * p)}</text>
        </g>
      ))}
      <path d={areaPath} fill="url(#areaGrad)" />
      <polyline points={polyline} fill="none" stroke={lineColor} strokeWidth={2} />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={4} fill="white" stroke={lineColor} strokeWidth={2} />
          <text x={p.x} y={pad.top + cH + 16} textAnchor="middle" fontSize={9} fill="#64748b">{data[i].label}</text>
        </g>
      ))}
    </svg>
  )
}
