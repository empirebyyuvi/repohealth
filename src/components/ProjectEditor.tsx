import { useCallback, useEffect, useMemo, useState } from 'react'
import { Project } from '../types'
import { scoreProject } from '../scoring'
import { cn } from '../utils/cn'

interface ProjectEditorProps {
  project: Project | null
  onSave: (project: Project) => void
  onDelete: () => void
  onClose: () => void
  onReport: () => void
}

export default function ProjectEditor({ project, onSave, onDelete, onClose, onReport }: ProjectEditorProps) {
  const [draft, setDraft] = useState<Project | null>(null)
  const [status, setStatus] = useState<'idle' | 'saved'>('idle')

  useEffect(() => {
    if (project) {
      setDraft({ ...project })
      setStatus('idle')
    }
  }, [project])

  const setField = useCallback(<K extends keyof Project>(key: K, value: Project[K]) => {
    setDraft((d) => (d ? { ...d, [key]: value } : null))
  }, [])

  const validJson = useMemo(() => {
    if (!draft) return true
    try {
      JSON.parse(draft.packageJson || '{}')
      return true
    } catch {
      return false
    }
  }, [draft])

  const report = useMemo(() => (draft ? scoreProject(draft) : null), [draft])

  const handleSave = useCallback(() => {
    if (!draft) return
    if (!draft.name.trim()) {
      setStatus('idle')
      return
    }
    onSave({ ...draft, updatedAt: Date.now() })
    setStatus('saved')
    setTimeout(() => setStatus('idle'), 2000)
  }, [draft, onSave])

  if (!draft) return null

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">{draft.name || 'Untitled project'}</h2>
          <p className="text-sm text-slate-400">Edit project details and repository file manifest locally.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-slate-200 border border-zinc-700 font-medium transition">Cancel</button>
          <button onClick={onReport} className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-medium transition shadow-md shadow-violet-500/25">View Report</button>
          <button onClick={handleSave} disabled={!draft.name.trim() || !validJson} className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition disabled:opacity-50 disabled:cursor-not-allowed">
            {status === 'saved' ? 'Saved' : 'Save'}
          </button>
          <button onClick={onDelete} className="px-4 py-2 rounded-lg text-red-400 hover:bg-red-500/10 border border-red-500/30 font-medium transition">Delete</button>
        </div>
      </div>

      <div className="grid gap-4 p-5 rounded-2xl border border-zinc-800 bg-zinc-950/50">
        <div className="col-span-3 sm:col-span-2 lg:col-span-3">
          <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Project name</label>
          <input
            className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-100 outline-none transition"
            value={draft.name}
            onChange={(e) => setField('name', e.target.value)}
            placeholder="e.g. nova-ui"
          />
        </div>
        <div className="col-span-3 sm:col-span-2 lg:col-span-3">
          <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Description</label>
          <input
            className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-100 outline-none transition"
            value={draft.description}
            onChange={(e) => setField('description', e.target.value)}
            placeholder="A short description of the project"
          />
        </div>
        <div className="col-span-3 sm:col-span-2 lg:col-span-3">
          <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Owner</label>
          <input
            className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-100 outline-none transition"
            value={draft.owner}
            onChange={(e) => setField('owner', e.target.value)}
            placeholder="e.g. creativedev"
          />
        </div>
        <div className="col-span-3 sm:col-span-2 lg:col-span-3">
          <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Tags (comma separated)</label>
          <input
            className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-100 outline-none transition"
            value={draft.tags.join(', ')}
            onChange={(e) => setField('tags', e.target.value.split(',').map((t) => t.trim()).filter(Boolean))}
            placeholder="react, ui-library, typescript"
          />
        </div>
      </div>

      <div className="grid gap-4 p-5 rounded-2xl border border-zinc-800 bg-zinc-950/50">
        <div className="lg:col-span-3">
          <div className="flex justify-between items-baseline mb-2">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Repository file list (one path per line)</label>
              <p className="text-xs text-slate-500">Paths used to detect structure: src/, tests/, .github/workflows/, LICENSE, README.md, etc.</p>
            </div>
            <span className={cn('text-xs font-mono', validJson ? 'text-slate-500' : 'text-red-400')}>
              {draft.files.length} files
            </span>
          </div>
          <textarea
            className="w-full h-64 mt-1 rounded-lg bg-zinc-900 border border-zinc-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 p-3 text-slate-100 font-mono text-sm outline-none transition resize-y"
            value={draft.files.map((f) => f.path).join('\n')}
            onChange={(e) => {
              const lines = e.target.value.split('\n').map((l) => l.trim()).filter(Boolean)
              setField('files', lines.map((path) => ({ path })))
            }}
            spellCheck={false}
          />
        </div>

        <div className="lg:col-span-3">
          <div className="flex justify-between items-baseline mb-2">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">package.json</label>
            <span className={cn('text-xs font-mono', validJson ? 'text-green-400' : 'text-red-400')}>
              {validJson ? 'valid JSON' : 'invalid JSON'}
            </span>
          </div>
          <textarea
            className="w-full h-64 mt-1 rounded-lg bg-zinc-900 border border-zinc-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 p-3 text-slate-100 font-mono text-sm outline-none transition resize-y"
            value={draft.packageJson}
            onChange={(e) => setField('packageJson', e.target.value)}
            spellCheck={false}
          />
        </div>

        <div className="lg:col-span-3">
          <div className="flex justify-between items-baseline mb-2">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">README.md content</label>
          </div>
          <textarea
            className="w-full h-64 mt-1 rounded-lg bg-zinc-900 border border-zinc-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 p-3 text-slate-100 font-mono text-sm outline-none transition resize-y"
            value={draft.readme}
            onChange={(e) => setField('readme', e.target.value)}
            spellCheck={false}
          />
        </div>
      </div>

      {report && (
        <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">Current health score</span>
            <span className="text-lg font-bold text-slate-200">
              {report.total} / {report.maxTotal} ({report.percentage}%) — {report.grade}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
