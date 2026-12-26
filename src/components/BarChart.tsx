import type { CategoryScore } from '../types'
import { categoryScore } from '../scoring'

interface BarChartProps {
  categories: CategoryScore[]
}

export default function BarChart({ categories }: BarChartProps) {
  return (
    <div className="space-y-3.5">
      {categories.map((cat) => {
        const { score, max, pct } = categoryScore(cat)
        const color = pct >= 80 ? '#22c55e' : pct >= 60 ? '#eab308' : pct >= 40 ? '#f97316' : '#ef4444'
        return (
          <div key={cat.id}>
            <div className="flex justify-between text-xs text-slate-400 mb-1.5">
              <span>{cat.title}</span>
              <span className="font-mono text-slate-300">{score} / {max}</span>
            </div>
            <div className="h-3 w-full rounded-full bg-zinc-800 overflow-hidden">
              <div className="h-full" style={{ width: `${pct}%`, backgroundColor: color }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
