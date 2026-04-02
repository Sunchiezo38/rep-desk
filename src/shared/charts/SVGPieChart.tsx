const COLORS = ['#3b82f6', '#ef4444', '#22c55e', '#eab308', '#8b5cf6', '#f97316', '#06b6d4', '#ec4899']

export function SVGPieChart({ data, width, height }: {
  data: Array<{ label: string; value: number }>
  width: number; height: number
}) {
  const cx = width / 2, cy = height / 2 - 10
  const r = Math.min(width, height) / 2 - 40
  const total = data.reduce((s, d) => s + d.value, 0) || 1

  let startAngle = -Math.PI / 2
  const slices = data.map((d, i) => {
    const angle = (d.value / total) * Math.PI * 2
    const endAngle = startAngle + angle
    const x1 = cx + r * Math.cos(startAngle)
    const y1 = cy + r * Math.sin(startAngle)
    const x2 = cx + r * Math.cos(endAngle)
    const y2 = cy + r * Math.sin(endAngle)
    const large = angle > Math.PI ? 1 : 0
    const path = `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2} Z`
    const midAngle = startAngle + angle / 2
    const labelX = cx + (r + 20) * Math.cos(midAngle)
    const labelY = cy + (r + 20) * Math.sin(midAngle)
    startAngle = endAngle
    return { path, color: COLORS[i % COLORS.length], label: d.label, pct: Math.round((d.value / total) * 100), labelX, labelY }
  })

  return (
    <svg width={width} height={height} className="rounded-lg border" style={{ backgroundColor: 'var(--bg-card)' }}>
      {slices.map((s, i) => (
        <g key={i}>
          <path d={s.path} fill={s.color} opacity={0.85} stroke="white" strokeWidth={2} />
          <text x={s.labelX} y={s.labelY} textAnchor="middle" fontSize={9} fill="#475569">{s.pct}%</text>
        </g>
      ))}
      <g transform={`translate(${10},${height - 20})`}>
        {slices.map((s, i) => (
          <g key={i} transform={`translate(${i * (width / slices.length)},0)`}>
            <rect width={8} height={8} fill={s.color} rx={2} />
            <text x={12} y={8} fontSize={9} fill="#64748b">{s.label}</text>
          </g>
        ))}
      </g>
    </svg>
  )
}
