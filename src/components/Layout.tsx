import { ReactNode } from 'react'

export interface LayoutProps {
  children: ReactNode
  onNew: () => void
  onImport: (file: File) => void
  onExport: () => void
}

export default function Layout({ children, onNew, onImport, onExport }: LayoutProps) {
  return (
    <div className="min-h-screen bg-zinc-900 text-slate-100">
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/40">RH</div>
            <div>
              <div className="text-lg font-bold tracking-tight">RepoHealth</div>
              <div className="text-xs text-slate-400">Repo health scoring & README generator — 100% local</div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <button onClick={onNew} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition shadow-md shadow-indigo-500/25">
              <span className="text-lg">+</span> New Project
            </button>
            <label className="flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-slate-200 border border-zinc-700 font-medium transition cursor-pointer">
              <input type="file" accept=".json" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onImport(f) }} />
              Import
            </label>
            <button onClick={onExport} className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-slate-200 border border-zinc-700 font-medium transition">Export</button>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-6 py-8">{children}</main>
    </div>
  )
}
