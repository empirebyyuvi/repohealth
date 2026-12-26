import { useCallback, useMemo, useState } from 'react'
import { Project, View } from './types'
import { loadProjects, saveProjects, seedProjects, importProjects, exportProjectsJson } from './storage'
import { scoreProject } from './scoring'
import Layout from './components/Layout'
import Dashboard from './components/Dashboard'
import ProjectEditor from './components/ProjectEditor'
import Report from './components/Report'

export default function App() {
  const [projects, setProjects] = useState<Project[]>(() => {
    const loaded = loadProjects()
    if (loaded.length > 0) return loaded
    const seeded = seedProjects()
    saveProjects(seeded)
    return seeded
  })
  const [view, setView] = useState<View>('dashboard')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [draft, setDraft] = useState<Project | null>(null)
  const [reportState, setReportState] = useState<{
    report: ReturnType<typeof scoreProject>
    readme: string
  } | null>(null)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const activeProject = useMemo(() => projects.find((p) => p.id === activeId), [projects, activeId])

  const persist = useCallback((next: Project[]) => {
    saveProjects(next)
    setProjects(next)
  }, [])

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }, [])

  const handleNew = useCallback(() => {
    const now = Date.now()
    const p: Project = {
      id: `proj-${now}`,
      name: '',
      description: '',
      owner: '',
      tags: [],
      files: [],
      packageJson: '{\n  "name": "",\n  "version": "0.1.0",\n  "description": "",\n  "license": "MIT"\n}',
      readme: '',
      createdAt: now,
      updatedAt: now,
    }
    setDraft(p)
    setActiveId(p.id)
    setView('editor')
  }, [])

  const handleOpen = useCallback((id: string) => {
    const p = projects.find((x) => x.id === id)
    if (!p) return
    setDraft({ ...p })
    setActiveId(id)
    setView('editor')
  }, [projects])

  const handleSave = useCallback(() => {
    if (!draft) return
    if (!draft.name.trim()) {
      showToast('Project name is required', 'error')
      return
    }
    try {
      JSON.parse(draft.packageJson || '{}')
    } catch {
      showToast('package.json must be valid JSON', 'error')
      return
    }
    const next = { ...draft, updatedAt: Date.now() }
    const updated = projects.map((p) => (p.id === next.id ? next : p))
    const all = updated.some((p) => p.id === next.id) ? updated : [next, ...projects]
    persist(all)
    setView('dashboard')
    showToast('Project saved locally')
  }, [draft, projects, persist, showToast])

  const handleDelete = useCallback((id: string) => {
    const name = projects.find((p) => p.id === id)?.name
    if (!name || !confirm(`Delete "${name}"?`)) return
    const next = projects.filter((p) => p.id !== id)
    persist(next)
    setActiveId(null)
    setView('dashboard')
    showToast(`Deleted "${name}"`)
  }, [projects, persist, showToast])

  const handleGenerate = useCallback(() => {
    if (!activeProject) return
    const r = scoreProject(activeProject)
    setReportState({ report: r, readme: '' })
    setView('report')
  }, [activeProject])

  const handleImportJson = useCallback((json: string) => {
    try {
      const incoming = importProjects(json)
      const next = [...projects, ...incoming]
      persist(next)
      showToast(`Imported ${incoming.length} project(s)`)
    } catch {
      showToast('Invalid JSON — could not import', 'error')
    }
  }, [projects, persist, showToast])

  const handleExport = useCallback(() => {
    const json = exportProjectsJson(projects)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'repohub-projects.json'
    a.click()
    URL.revokeObjectURL(url)
    showToast('Projects exported')
  }, [projects, showToast])

  const handleImportFile = useCallback(
    (file: File) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          handleImportJson(String(e.target?.result))
        } catch {
          showToast('Failed to read file', 'error')
        }
      }
      reader.readAsText(file)
    },
    [handleImportJson, showToast]
  )

  if (view === 'editor' && draft) {
    return (
      <Layout onNew={handleNew} onImport={() => {}} onExport={handleExport}>
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => {
                setView('dashboard')
                setActiveId(null)
              }}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-slate-200 border border-zinc-700 text-sm font-medium transition"
            >
              ← Back
            </button>
          </div>
          <ProjectEditor
            project={draft}
            onSave={handleSave}
            onDelete={() => handleDelete(activeId!)}
            onClose={() => {
              setView('dashboard')
              setActiveId(null)
            }}
            onReport={handleGenerate}
          />
        </div>
      </Layout>
    )
  }

  if (view === 'report' && activeProject && reportState) {
    return (
      <Layout onNew={handleNew} onImport={() => {}} onExport={handleExport}>
        <Report project={activeProject} onBack={() => { setView('editor'); setActiveId(activeId) }} />
      </Layout>
    )
  }

  return (
    <Layout onNew={handleNew} onImport={handleImportFile} onExport={handleExport}>
      <div className="max-w-7xl mx-auto">
        <Dashboard projects={projects} onOpen={handleOpen} onDelete={handleDelete} onNew={handleNew} />
      </div>
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium shadow-xl ${
            toast.type === 'success'
              ? 'bg-green-900/20 border-green-500/50 text-green-200'
              : 'bg-red-900/20 border-red-500/50 text-red-200'
          }`}
        >
          {toast.message}
        </div>
      )}
    </Layout>
  )
}
