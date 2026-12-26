import { useCallback, useEffect, useMemo, useState } from 'react'
import { Project } from '../types'
import { cn } from '../utils/cn'
import { scoreProject, failedChecks, categoryScore, gradeColor, impactColor } from '../scoring'
import { generateReadme } from '../generator'
import { markdownToHtml } from '../markdown'
import RadarChart from './RadarChart'
import BarChart from './BarChart'

interface ReportProps {
  project: Project
  onBack: () => void
}

export default function Report({ project, onBack }: ReportProps) {
  const [tab, setTab] = useState<'health' | 'readme'>('health')
  const [readmeText, setReadmeText] = useState('')
  const report = useMemo(() => scoreProject(project), [project])
  const generated = useMemo(() => generateReadme(project, report), [project, report])

  useEffect(() => {
    setReadmeText(generated)
  }, [generated])

  const handleRegenerate = useCallback(() => {
    setReadmeText(generated)
  }, [generated])

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(readmeText)
  }, [readmeText])

  const handleDownload = useCallback(() => {
    const blob = new Blob([readmeText], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${(project.name || 'project').replace(/\s+/g, '-')}-README.md`
    a.click()
    URL.revokeObjectURL(url)
  }, [project.name, readmeText])

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <button onClick={onBack} className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-slate-200 border border-zinc-700 font-medium transition">
          ← Back to projects
        </button>
        <div>
          <h2 className="text-xl font-bold">{project.name}</h2>
          <p className="text-sm text-slate-400">{project.description}</p>
        </div>
        <span className={cn('px-3 py-1 rounded-md text-xs font-bold', gradeColor(report.grade))}>
          Grade: {report.grade} • {report.percentage}%
        </span>
      </div>

      <div className="p-5 rounded-2xl border border-zinc-800 bg-zinc-950/50">
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setTab('health')}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium transition',
              tab === 'health'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                : 'bg-zinc-900 border border-zinc-800 text-slate-300 hover:bg-zinc-800'
            )}
          >
            Health Score
          </button>
          <button
            onClick={() => setTab('readme')}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium transition',
              tab === 'readme'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                : 'bg-zinc-900 border border-zinc-800 text-slate-300 hover:bg-zinc-800'
            )}
          >
            README Generator
          </button>
        </div>

        {tab === 'health' ? (
          <HealthView report={report} />
        ) : (
          <ReadmeView
            readmeText={readmeText}
            setReadmeText={setReadmeText}
            handleRegenerate={handleRegenerate}
            handleCopy={handleCopy}
            handleDownload={handleDownload}
          />
        )}
      </div>
    </div>
  )
}

function HealthView({ report }: { report: ReturnType<typeof scoreProject> }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Overall score" value={`${report.total} / ${report.maxTotal}`} />
        <StatCard label="Percentage" value={`${report.percentage}%`} />
        <StatCard label="Grade" value={report.grade} />
        <StatCard label="Checks passed" value={checksPassed(report)} />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <div className="mb-3">Category breakdown</div>
          <RadarChart categories={report.categories} size={300} />
        </div>
        <div>
          <div className="mb-3">Score per category</div>
          <BarChart categories={report.categories} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {report.categories.map((cat) => (
          <CategoryCard key={cat.id} category={cat} />
        ))}
      </div>

      <FixItList report={report} />
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className="text-lg font-bold text-slate-100">{value}</p>
    </div>
  )
}

function CategoryCard({ category }: { category: ReturnType<typeof scoreProject>['categories'][number] }) {
  const { score, max, pct } = categoryScore(category)
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 flex flex-col">
      <div className="flex justify-between items-baseline mb-2">
        <h4 className="font-semibold text-slate-200">{category.title}</h4>
        <span className="text-xs font-mono text-slate-400">{score} / {max}</span>
      </div>
      <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden mb-3">
        <div className="h-full" style={{ width: `${pct}%`, backgroundColor: pct >= 80 ? '#22c55e' : pct >= 60 ? '#eab308' : pct >= 40 ? '#f97316' : '#ef4444' }} />
      </div>
      <ul className="text-xs space-y-1.5">
        {category.checks.map((c) => (
          <li key={c.id} className="flex items-center gap-2">
            <span className={`w-1.5 h-1.5 rounded-full ${c.passed ? 'bg-green-500' : 'bg-zinc-600'}`} />
            <span className={cn('text-[11px]', c.passed ? 'text-slate-400' : 'text-slate-300')}>
              {c.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function FixItList({ report }: { report: ReturnType<typeof scoreProject> }) {
  const failed = failedChecks(report)
  if (failed.length === 0) {
    return (
      <div className="rounded-xl border border-green-500/30 bg-green-900/20 p-4">
        <h3 className="font-semibold text-green-200 mb-2">Fix-it Checklist</h3>
        <p className="text-sm text-green-300">No action items — your repository is in great shape!</p>
      </div>
    )
  }
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 flex flex-col">
      <div className="flex justify-between items-baseline mb-3">
        <h3 className="font-semibold text-slate-200">Fix-it Checklist (sorted by impact)</h3>
        <span className="text-xs text-slate-500">{failed.length} item(s)</span>
      </div>
      <ul className="space-y-3">
        {failed.map((c) => {
          const cat = report.categories.find((x) => x.checks.includes(c))?.title ?? ''
          return (
            <li key={c.id} className="p-3 rounded-lg border border-zinc-800 bg-zinc-950/50">
              <div className="flex flex-wrap justify-between items-start gap-2 mb-1">
                <span className="text-xs font-bold">{c.label}</span>
                <span className={cn('px-2 py-0.5 rounded text-[10px] font-bold', impactColor(c.impact))}>
                  {c.impact}
                </span>
                <span className="text-xs text-slate-500">{cat}</span>
              </div>
              <p className="text-sm text-slate-400 mb-1">{c.explanation}</p>
              {c.fixIt && (
                <p className="text-xs text-slate-300 leading-relaxed">
                  <span className="font-semibold text-slate-200">Fix:</span> {c.fixIt}
                </p>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function checksPassed(report: ReturnType<typeof scoreProject>): string {
  let passed = 0
  let total = 0
  for (const cat of report.categories) {
    for (const c of cat.checks) {
      total++
      if (c.passed) passed++
    }
  }
  return `${passed} / ${total}`
}

interface ReadmeViewProps {
  readmeText: string
  setReadmeText: (text: string) => void
  handleRegenerate: () => void
  handleCopy: () => Promise<void>
  handleDownload: () => void
}

function ReadmeView({
  readmeText,
  setReadmeText,
  handleRegenerate,
  handleCopy,
  handleDownload,
}: ReadmeViewProps) {
  return (
    <div className="flex flex-col lg:flex-row gap-5 h-[600px]">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex justify-between items-end mb-3">
          <div>
            <h3 className="font-semibold text-slate-200 mb-1">Generated README.md</h3>
            <p className="text-xs text-slate-500">Editable. Preview updates live.</p>
          </div>
          <div className="flex gap-2">
            <button onClick={handleRegenerate} className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-slate-200 border border-zinc-700 text-sm font-medium transition">Regenerate</button>
            <button onClick={handleCopy} className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition shadow-sm">Copy</button>
            <button onClick={handleDownload} className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition shadow-sm">Download .md</button>
          </div>
        </div>
        <textarea
          className="flex-1 rounded-lg bg-zinc-950 border border-zinc-800 p-4 text-slate-100 font-mono text-sm outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none"
          value={readmeText}
          onChange={(e) => setReadmeText(e.target.value)}
          spellCheck={false}
        />
      </div>
      <div className="lg:w-1/2 flex flex-col border border-zinc-800 rounded-lg bg-zinc-950 overflow-hidden">
        <div className="px-4 py-3 border-b border-zinc-800 bg-zinc-900 text-xs font-semibold text-slate-400 uppercase tracking-wider">Live Preview</div>
        <div className="flex-1 overflow-y-auto p-6 markdown-body">
          <div dangerouslySetInnerHTML={{ __html: markdownToHtml(readmeText) }} />
        </div>
      </div>
    </div>
  )
}
