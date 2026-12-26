export type Impact = 'high' | 'medium' | 'low'

export interface CheckResult {
  id: string
  label: string
  points: number
  maxPoints: number
  passed: boolean
  explanation: string
  fixIt?: string
  impact: Impact
}

export interface CategoryScore {
  id: string
  title: string
  checks: CheckResult[]
}

export interface RepoFile {
  path: string
}

export interface Project {
  id: string
  name: string
  description: string
  owner: string
  tags: string[]
  files: RepoFile[]
  packageJson: string
  readme: string
  createdAt: number
  updatedAt: number
}

export interface ScoreReport {
  projectId: string
  generatedAt: number
  categories: CategoryScore[]
  total: number
  maxTotal: number
  grade: string
  percentage: number
}

export type View = 'dashboard' | 'editor' | 'report'
