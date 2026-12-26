import type { CategoryScore } from '../types'
import { categoryScore } from '../scoring'

interface RadarChartProps {
  categories: CategoryScore[]
  size?: number
}

export default function RadarChart({ categories, size = 260 }: RadarChartProps) {
  const cx = size / 2
  const cy = size / 2
  const outer = size * 0.36
  const n = categories.length
  const scored = categories.map((cat) => categoryScore(cat))

  const axisPoints = categories.map((_, idx) => {
    const angle = (Math.PI / 2) + (idx * (2 * Math.PI)) / n
    return {
      x: cx + outer * Math.cos(angle),
      y: cy - outer * Math.sin(angle),
      lx: cx + outer * 1.18 * Math.cos(angle),
      ly: cy - outer * 1.18 * Math.sin(angle),
    }
  })

  const gridRings = [0.33, 0.66, 1].map((g) => {
    const pts = categories.map((_, idx) => {
      const angle = (Math.PI / 2) + (idx * (2 * Math.PI)) / n
      return `${cx + outer * g * Math.cos(angle)},${cy - outer * g * Math.sin(angle)}`
    })
    return <polygon key={g} points={pts.join(' ')} fill="none" stroke="#3f4656" strokeWidth={1} />
  })

  const dataPts = scored.map(({ pct }, idx) => {
    const angle = (Math.PI / 2) + (idx * (2 * Math.PI)) / n
    const r = outer * (pct / 100)
    return `${cx + r * Math.cos(angle)},${cy - r * Math.sin(angle)}`
  })

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mb-2">
        {gridRings}
        {categories.map((_, idx) => (
          <line
            key={idx}
            x1={cx}
            y1={cy}
            x2={axisPoints[idx].x}
            y2={axisPoints[idx].y}
            stroke="#3f4656"
            strokeWidth={1}
          />
        ))}
        <polygon points={dataPts.join(' ')} fill="rgba(99, 102, 241, 0.25)" stroke="#6366f1" strokeWidth={2} />
        {dataPts.map((pt, idx) => (
          <circle key={idx} cx={pt.split(',')[0]} cy={pt.split(',')[1]} r={3.5} fill="#6366f1" stroke="#ffffff" strokeWidth={1.5} />
        ))}
      </svg>
      <div className="flex flex-wrap justify-center gap-4 text-xs text-slate-400">
        {scored.map((_, idx) => (
          <div key={idx} className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-500" />
            {categories[idx].title}
          </div>
        ))}
      </div>
    </div>
  )
}
