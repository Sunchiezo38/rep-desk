export function SVGBarChart({ data, width, height, barColor = '#3b82f6' }: {
  data: Array<{ label: string; value: number }>
  width: number; height: number; barColor?: string
}) {
  const pad = { top: 20, right: 20, bottom: 30, left: 40 }
  const cW = width - pad.left - pad.right
  const cH = height - pad.top - pad.bottom
  const max = Math.max(...data.map(d => d.value), 1)
  const bW = (cW / data.length) * 0.7
  const gap = (cW / data.length) * 0.3

  return (
    <svg width={width} height={height} className="rounded-lg border" style={{ backgroundColor: 'var(--bg-card)' }}>
      <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + cH} stroke="#e2e8f0" />
      {[0, 0.25, 0.5, 0.75, 1].map(p => (
        <g key={p}>
          <line x1={pad.left - 5} y1={pad.top + cH * (1 - p)} x2={pad.left + cW} y2={pad.top + cH * (1 - p)} stroke="#f1f5f9" />
          <text x={pad.left - 8} y={pad.top + cH * (1 - p) + 4} textAnchor="end" fontSize={10} fill="#94a3b8">{Math.round(max * p)}</text>
        </g>
      ))}
      {data.map((d, i) => {
        const bH = (d.value / max) * cH
        const x = pad.left + i * (bW + gap) + gap / 2
        const y = pad.top + cH - bH
        return (
          <g key={i}>
            <rect x={x} y={y} width={bW} height={bH} fill={barColor} rx={4} opacity={0.85} />
            <text x={x + bW / 2} y={pad.top + cH + 16} textAnchor="middle" fontSize={10} fill="#64748b">{d.label}</text>
            <text x={x + bW / 2} y={y - 6} textAnchor="middle" fontSize={10} fill="#475569" fontWeight="600">{d.value}</text>
          </g>
        )
      })}
    </svg>
  )
}
