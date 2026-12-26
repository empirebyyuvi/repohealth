import { Project } from '../types'
import { scoreProject, gradeColor } from '../scoring'
import { cn } from '../utils/cn'

interface DashboardProps {
  projects: Project[]
  onOpen: (id: string) => void
  onDelete: (id: string) => void
  onNew: () => void
}

export default function Dashboard({ projects, onOpen, onDelete, onNew }: DashboardProps) {
  const sorted = [...projects].sort((a, b) => b.updatedAt - a.updatedAt)
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Projects</h2>
        <p className="text-slate-400 text-sm">
          Saved locally in your browser — no accounts, no APIs, no external services.
        </p>
      </div>
      <button onClick={onNew} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition shadow-md shadow-indigo-500/25">
        <span className="text-lg">+</span> New Project
      </button>

      {sorted.length === 0 ? (
      <div className="flex flex-col items-center justify-center py-20 text-center rounded-2xl border-2 border-dashed border-zinc-800 bg-zinc-950/50">
        <div className="text-4xl mb-3">📭</div>
        <h3 className="font-semibold text-slate-200 mb-1">No projects yet</h3>
        <p className="text-slate-500 text-sm mb-6">Create your first project or import a JSON export.</p>
        <button onClick={onNew} className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium">
          Create project
        </button>
      </div>
    ) : (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {sorted.map((p) => (
          <ProjectCard key={p.id} project={p} onOpen={() => onOpen(p.id)} onDelete={() => onDelete(p.id)} />
        ))}
      </div>
    )
    }
    </div>
  )
}

function ProjectCard({ project, onOpen, onDelete }: { project: Project; onOpen: () => void; onDelete: () => void }) {
  const report = scoreProject(project)
  const updated = new Date(project.updatedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })
  const gc = gradeColor(report.grade)
  return (
    <div
      className={cn(
        'rounded-xl border border-zinc-800 bg-zinc-950 p-5 hover:border-zinc-700 transition group cursor-pointer',
        'odd:border-zinc-800'
      )}
      onClick={onOpen}
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-bold text-slate-100">{project.name}</h3>
        <span className={cn('text-xs font-bold px-2 py-1 rounded', gc)}>{report.grade}</span>
      </div>
      <p className="text-sm text-slate-400 mb-4 line-clamp-2">{project.description}</p>
      <div className="flex flex-wrap gap-1.5 mb-4">
        {project.tags.slice(0, 4).map((t) => (
          <span key={t} className="px-2 py-0.5 rounded text-xs border border-zinc-800 bg-zinc-900 text-slate-400">
            {t}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between text-xs text-slate-500 border-t border-zinc-800 pt-3">
        <span>{updated}</span>
        <span>{project.files.length} files • {report.total} / {report.maxTotal}</span>
      </div>
      <button onClick={onDelete} className="mt-4 w-full py-2 rounded-lg border border-red-500/30 text-red-400 text-xs font-medium hover:bg-red-500/10 transition">
        Delete project
      </button>
    </div>
  )
}
