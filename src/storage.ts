import { Project } from './types'

const STORAGE_KEY = 'repohub_projects_v1'

export function loadProjects(): Project[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map((p: any) => ({
      id: p.id || crypto.randomUUID(),
      name: String(p.name || 'Untitled'),
      description: String(p.description || ''),
      owner: String(p.owner || ''),
      tags: Array.isArray(p.tags) ? p.tags.filter((t: any) => typeof t === 'string') : [],
      files: Array.isArray(p.files)
        ? p.files.filter((f: any) => f && typeof f.path === 'string').map((f: any) => ({ path: String(f.path) }))
        : [],
      packageJson: String(p.packageJson || '{}'),
      readme: String(p.readme || ''),
      createdAt: Number(p.createdAt) || Date.now(),
      updatedAt: Number(p.updatedAt) || Date.now(),
    }))
  } catch {
    return []
  }
}

export function saveProjects(projects: Project[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects, null, 2))
}

export function importProjects(json: string): Project[] {
  const parsed = JSON.parse(json)
  if (!Array.isArray(parsed)) throw new Error('Expected a JSON array of projects')
  const now = Date.now()
  return parsed.map((p: any, i: number) => ({
    id: p.id || `imported-${now}-${i}`,
    name: String(p.name || 'Untitled'),
    description: String(p.description || ''),
    owner: String(p.owner || ''),
    tags: Array.isArray(p.tags) ? p.tags.filter((t: any) => typeof t === 'string') : [],
    files: Array.isArray(p.files)
      ? p.files.filter((f: any) => f && typeof f.path === 'string').map((f: any) => ({ path: String(f.path) }))
      : [],
    packageJson: String(p.packageJson || '{}'),
    readme: String(p.readme || ''),
    createdAt: Number(p.createdAt) || now,
    updatedAt: Number(p.updatedAt) || now,
  }))
}

export function exportProjectsJson(projects: Project[]): string {
  return JSON.stringify(projects, null, 2)
}

const now = Date.now()

export function seedProjects(): Project[] {
  return [
    {
      id: 'proj-nova-ui',
      name: 'nova-ui',
      description: 'A lightweight, accessible React component library for rapid UI development.',
      owner: 'creativedev',
      tags: ['react', 'ui-library', 'typescript', 'components'],
      files: [
        { path: 'package.json' },
        { path: 'README.md' },
        { path: 'LICENSE' },
        { path: 'CONTRIBUTING.md' },
        { path: '.github/workflows/ci.yml' },
        { path: '.github/ISSUE_TEMPLATE/bug_report.md' },
        { path: '.github/ISSUE_TEMPLATE/feature_request.md' },
        { path: 'src/index.ts' },
        { path: 'src/components/Button/Button.tsx' },
        { path: 'src/components/Button/Button.test.tsx' },
        { path: 'src/components/Card/Card.tsx' },
        { path: '__tests__/index.test.ts' },
        { path: 'docs/getting-started.md' },
        { path: 'docs/components.md' },
      ],
      packageJson: `{
  "name": "nova-ui",
  "version": "1.0.0",
  "description": "A lightweight, accessible React component library.",
  "main": "dist/index.js",
  "module": "dist/index.esm.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsup",
    "test": "vitest run",
    "lint": "eslint src",
    "prepublishOnly": "npm run build"
  },
  "peerDependencies": {
    "react": ">=18.0.0",
    "react-dom": ">=18.0.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "vitest": "^1.0.0",
    "tsup": "^8.0.0",
    "eslint": "^8.57.0"
  },
  "license": "MIT"
}`,
      readme: `# nova-ui

![npm version](https://img.shields.io/npm/v/nova-ui)
![license](https://img.shields.io/npm/l/nova-ui)
![CI](https://img.shields.io/github/actions/workflow/status/creativedev/nova-ui/ci.yml)

A lightweight, accessible React component library for rapid UI development. Build design systems faster with fully typed, tree-shakable components.

## Table of Contents

- [Installation](#installation)
- [Usage](#usage)
- [Features](#features)
- [License](#license)

## Installation

\`\`\`bash
npm install nova-ui
\`\`\`

## Usage

\`\`\`tsx
import { Button } from 'nova-ui'

export default function App() {
  return <Button variant="primary">Get started</Button>
}
\`\`\`

## Features

- Tree-shakable ES modules
- Full TypeScript support
- Accessible by design (ARIA attributes, keyboard navigation)
- Zero runtime dependencies

## License

MIT

## Contributing

See CONTRIBUTING.md for guidelines on issues and pull requests.`,
      createdAt: now - 86400000 * 12,
      updatedAt: now - 86400000 * 2,
    },
    {
      id: 'proj-taskflow-cli',
      name: 'taskflow-cli',
      description: 'A command-line task manager with local JSON storage, colored output, and zero dependencies.',
      owner: 'shellscripter',
      tags: ['node', 'cli', 'productivity', 'javascript'],
      files: [
        { path: 'package.json' },
        { path: 'README.md' },
        { path: 'LICENSE' },
        { path: 'CONTRIBUTING.md' },
        { path: '.github/workflows/release.yml' },
        { path: '.github/ISSUE_TEMPLATE/bug_report.md' },
        { path: 'bin/taskflow' },
        { path: 'src/index.js' },
        { path: 'src/commands/add.js' },
        { path: 'src/commands/list.js' },
        { path: 'src/commands/done.js' },
        { path: 'tests/add.test.js' },
        { path: 'tests/list.test.js' },
        { path: 'docs/usage.md' },
      ],
      packageJson: `{
  "name": "taskflow-cli",
  "version": "2.1.0",
  "description": "A command-line task manager with local JSON storage.",
  "bin": {
    "taskflow": "bin/taskflow"
  },
  "scripts": {
    "start": "node bin/taskflow",
    "test": "node tests/run.js",
    "lint": "eslint src"
  },
  "keywords": ["cli", "tasks", "productivity"],
  "license": "ISC"
}`,
      readme: `# taskflow-cli

![license](https://img.shields.io/badge/license-ISC-green)
![node](https://img.shields.io/badge/node-%3E%3D18-green)

Command-line task manager with local JSON storage and colorful output. Keep your to-do list in the terminal.

## Table of Contents

- [Installation](#installation)
- [Usage](#usage)
- [License](#license)

## Installation

\`\`\`bash
npm install -g taskflow-cli
\`\`\`

## Usage

\`\`\`bash
taskflow add "Buy groceries"
taskflow list
taskflow done 1
\`\`\`

## Commands

- \`add <task>\` — create a new task
- \`list\` — show all tasks
- \`done <id>\` — mark a task complete

## License

ISC

## Contributing

Pull requests are welcome. See CONTRIBUTING.md for details.`,
      createdAt: now - 86400000 * 30,
      updatedAt: now - 86400000 * 10,
    },
    {
      id: 'proj-data-insights',
      name: 'data-insights',
      description: 'Small, dependency-light Python helpers for cleaning and exploring tabular data.',
      owner: 'pypathinker',
      tags: ['python', 'data', 'analysis', 'csv'],
      files: [
        { path: 'README.md' },
        { path: 'LICENSE' },
        { path: 'CONTRIBUTING.md' },
        { path: 'pyproject.toml' },
        { path: '.github/workflows/test.yml' },
        { path: '.github/ISSUE_TEMPLATE/bug_report.md' },
        { path: 'src/data_insights/__init__.py' },
        { path: 'src/data_insights/clean.py' },
        { path: 'src/data_insights/explore.py' },
        { path: 'tests/test_clean.py' },
        { path: 'tests/test_explore.py' },
        { path: 'docs/api.md' },
        { path: 'docs/examples.md' },
      ],
      packageJson: `{
  "name": "data-insights",
  "version": "0.4.0",
  "description": "Small helpers for cleaning and exploring tabular data.",
  "license": "MIT"
}`,
      readme: `# data-insights

![python](https://img.shields.io/badge/python-3.9%2B-blue)
![license](https://img.shields.io/badge/license-MIT-green)

Small, dependency-light Python helpers for cleaning and exploring tabular data.

## Table of Contents

- [Installation](#installation)
- [Usage](#usage)
- [License](#license)

## Installation

\`\`\`bash
pip install data-insights
\`\`\`

## Usage

\`\`\`python
from data_insights import clean, explore

cleaned = clean(df)
summary = explore(cleaned)
\`\`\`

## License

MIT`,
      createdAt: now - 86400000 * 45,
      updatedAt: now - 86400000 * 20,
    },
  ]
}
