import { Project, ScoreReport } from './types'
import { failedChecks, categoryScore } from './scoring'

export function detectTechStack(packageJson: string): string[] {
  let pkg: Record<string, unknown> = {}
  try {
    pkg = JSON.parse(packageJson || '{}') as Record<string, unknown>
  } catch {
    pkg = {}
  }
  const deps = {
    ...((pkg.dependencies as Record<string, string> | undefined) ?? {}),
    ...((pkg.devDependencies as Record<string, string> | undefined) ?? {}),
    ...((pkg.peerDependencies as Record<string, string> | undefined) ?? {}),
  }

  const map: Record<string, string> = {
    react: 'React',
    vue: 'Vue',
    svelte: 'Svelte',
    next: 'Next.js',
    nuxt: 'Nuxt',
    angular: 'Angular',
    express: 'Express',
    fastify: 'Fastify',
    tailwindcss: 'Tailwind CSS',
    typescript: 'TypeScript',
    '@types/react': 'TypeScript',
    vitest: 'Vitest',
    jest: 'Jest',
    playwright: 'Playwright',
    cypress: 'Cypress',
    django: 'Django',
    flask: 'Flask',
    fastapi: 'FastAPI',
    pandas: 'pandas',
    numpy: 'NumPy',
  }

  const stack: string[] = []
  Object.keys(deps).forEach((key) => {
    const name = map[key.toLowerCase()]
    if (name && !stack.includes(name)) stack.push(name)
  })
  if (!stack.length) stack.push('JavaScript')
  return stack
}

function badgeColorForGrade(grade: string): string {
  switch (grade[0]) {
    case 'A':
      return 'green'
    case 'B':
      return 'yellow'
    case 'C':
      return 'orange'
    case 'D':
      return 'red'
    default:
      return 'lightgrey'
  }
}

export function generateReadme(project: Project, report: ScoreReport): string {
  const { name, description, owner, files, packageJson } = project
  const { total, maxTotal, grade, percentage } = report
  const tech = detectTechStack(packageJson)

  let pkg: Record<string, unknown> = {}
  try {
    pkg = JSON.parse(packageJson || '{}') as Record<string, unknown>
  } catch {
    pkg = {}
  }
  const license = (typeof pkg.license === 'string' && pkg.license.length > 0
    ? pkg.license
    : 'See LICENSE file') as string

  const badgeLine = [
    `![Repo Health](https://img.shields.io/badge/health-${total}%2F${maxTotal}-${badgeColorForGrade(grade)})`,
    ...tech.map((t) => `![${t}](https://img.shields.io/badge/${encodeURIComponent(t)}-blue)`),
    `![License](https://img.shields.io/badge/license-${encodeURIComponent(license)}-green)`,
  ].join(' ')

  const tree =
    files.length > 0
      ? files.map((f) => `  ${f.path}`).join('\n')
      : '(no files listed)'

  const failed = failedChecks(report)
  const fixItLines = failed.length
    ? failed.map((c) => `- [ ] **${c.label}** — ${c.explanation}`).join('\n')
    : '- [ ] No action items. Your repository is in great shape!'

  const tableRows = report.categories
    .map((cat) => {
      const { score, max } = categoryScore(cat)
      return `| ${cat.title} | ${score} | ${max} |`
    })
    .join('\n')

  const installCmd = tech.includes('Python') ? 'pip install -e .' : 'npm install'

  return `# ${name}

${badgeLine}

${description}

## Table of Contents

- [About](#about)
- [Installation](#installation)
- [Usage](#usage)
- [Features](#features)
- [Project Health](#project-health)
- [Fix-it Checklist](#fix-it-checklist)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

## About

${description}

## Installation

\`\`\`bash
git clone https://github.com/${owner}/${name}.git
cd ${name}
${installCmd}
\`\`\`

## Usage

\`\`\`bash
# See the docs/ folder for examples
\`\`\`

## Features

- ${tech.join(', ')} stack
- Tested and CI-verified workflows
- Documented API

## Project Health

**Overall score: ${total} / ${maxTotal} (${percentage}%) — Grade: ${grade}**

| Category | Score | Max |
|---|---|---|
${tableRows}

## Fix-it Checklist

${fixItLines}

## Project Structure

\`\`\`
${name}/
${tree}
\`\`\`

## Contributing

Contributions are welcome! Please read CONTRIBUTING.md for details on our code of conduct and the process for submitting pull requests.

## License

${license}

---

*Generated with RepoHealth — a client-side repository health checker.*
`
}
