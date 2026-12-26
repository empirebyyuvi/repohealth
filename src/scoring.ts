import { Project, CheckResult, CategoryScore, ScoreReport, Impact } from './types'

const IMPACT_ORDER: Record<Impact, number> = { high: 0, medium: 1, low: 2 }

function check(
  id: string,
  label: string,
  points: number,
  maxPoints: number,
  passed: boolean,
  explanation: string,
  fixIt: string,
  impact: Impact
): CheckResult {
  return { id, label, points, maxPoints, passed, explanation, fixIt, impact }
}

export function scoreProject(project: Project): ScoreReport {
  const { files, packageJson, readme } = project
  const paths = files.map((f) => f.path.toLowerCase())
  const fileNames = paths.map((p) => p.split('/').pop()!)
  const pathSet = new Set(paths)

  const readmeLower = readme.toLowerCase()
  let pkg: Record<string, unknown> = {}
  try {
    pkg = JSON.parse(packageJson || '{}') as Record<string, unknown>
  } catch {
    pkg = {}
  }

  const scripts = (pkg.scripts as Record<string, string> | undefined) ?? {}
  const hasTestScript = typeof scripts.test === 'string' && scripts.test.length > 0
  const hasLicenseField = typeof pkg.license === 'string' && pkg.license.length > 0

  const hasReadme = fileNames.some(
    (n) => n === 'readme.md' || n === 'readme' || n === 'readme.rst' || n === 'readme.txt'
  )
  const hasLicenseFile = fileNames.some((n) => n.startsWith('license') || n.startsWith('licence'))
  const hasContributing = fileNames.includes('contributing.md')
  const hasConduct = fileNames.some(
    (n) => n.includes('code_of_conduct') || n.includes('code-of-conduct')
  )
  const issueTemplates = paths.filter(
    (p) =>
      p.includes('.github/issue_template/') &&
      (p.endsWith('.md') || p.endsWith('.yml') || p.endsWith('.yaml'))
  )
  const workflows = paths.filter(
    (p) => p.startsWith('.github/workflows/') && (p.endsWith('.yml') || p.endsWith('.yaml'))
  )
  const otherCi = [
    '.travis.yml',
    '.circleci/config.yml',
    '.gitlab-ci.yml',
    'jenkinsfile',
    'azure-pipelines.yml',
  ].some((f) => pathSet.has(f))
  const testFiles = paths.filter(
    (p) =>
      /\.(test|spec)\.[jt]sx?$/.test(p) ||
      p.includes('__tests__') ||
      p.startsWith('tests/') ||
      p.startsWith('test/')
  )
  const hasCoverageHint =
    readmeLower.includes('coverage') ||
    paths.some((p) => p.includes('.nycrc') || p.includes('/coverage') || p === 'coverage')
  const hasDocsDir = paths.some((p) => p.startsWith('docs/'))
  const hasApiDoc = paths.some((p) => p.startsWith('docs/') && (p.includes('api') || p.includes('reference')))
  const hasSrc = paths.some((p) => p.startsWith('src/'))
  const hasTestsDir = paths.some((p) => p.startsWith('tests/') || p.includes('__tests__'))
  const hasGithub = paths.some((p) => p.startsWith('.github/'))
  const hasRootConfig = fileNames.some(
    (n) =>
      n === 'tsconfig.json' ||
      n === '.eslintrc.js' ||
      n === 'eslint.config.js' ||
      n === 'pyproject.toml' ||
      n === 'setup.cfg' ||
      n === 'package.json'
  )

  const hasSection = (word: string) => new RegExp(`^#{1,6}\\s*${word}`, 'im').test(readme)
  const hasBadges = /!\[[^\]]*\]\([^)]*?(?:shields\.io|badge|img\.shields)/i.test(readme)
  const hasImages = /!\[[^\]]*\]\(/i.test(readme)
  const hasToc = /table of contents/i.test(readme)

  const badgeNpm = /npm\/v\/|badge\/version|version.*badge/i.test(readme)
  const badgeCi = /actions\/workflow|ci.*badge|build.*badge|pipeline.*badge/i.test(readme)
  const badgeLicense = /npm\/l\/|license.*badge/i.test(readme)
  const badgeCoverage = /coverage.*badge|codecov/i.test(readme)

  const checks: CheckResult[] = []

  // ---------- README Quality (max 25) ----------
  checks.push(
    check(
      'r-has-readme',
      'Root README present',
      8,
      8,
      hasReadme,
      hasReadme ? 'README.md found at the repository root.' : 'No README.md found at the repository root.',
      'Add a README.md file in the repository root explaining what the project does.',
      'high'
    )
  )
  checks.push(
    check(
      'r-length-300',
      'Substantial length (≥300 chars)',
      4,
      4,
      readme.length >= 300,
      `README is ${readme.length} characters long.`,
      'Expand the README to at least 300 characters.',
      'medium'
    )
  )
  checks.push(
    check(
      'r-length-1000',
      'Detailed length (≥1000 chars)',
      3,
      3,
      readme.length >= 1000,
      `README is ${readme.length} characters long.`,
      'Aim for 1,000+ characters to cover setup, usage, and examples.',
      'low'
    )
  )
  checks.push(
    check(
      'r-install',
      'Installation section',
      3,
      3,
      hasSection('install'),
      hasSection('install') ? 'Installation heading detected.' : 'No Installation section found.',
      'Add an "## Installation" section with install commands.',
      'medium'
    )
  )
  checks.push(
    check(
      'r-usage',
      'Usage section',
      3,
      3,
      hasSection('usage'),
      hasSection('usage') ? 'Usage heading detected.' : 'No Usage section found.',
      'Add an "## Usage" section with code examples.',
      'medium'
    )
  )
  checks.push(
    check(
      'r-features',
      'Features section',
      2,
      2,
      hasSection('features'),
      hasSection('features') ? 'Features heading detected.' : 'No Features section found.',
      'Add an "## Features" section listing key capabilities.',
      'low'
    )
  )
  checks.push(
    check(
      'r-license-section',
      'License section',
      2,
      2,
      hasSection('license'),
      hasSection('license') ? 'License heading detected.' : 'No License section found.',
      'Add an "## License" section.',
      'low'
    )
  )
  checks.push(
    check(
      'r-badges',
      'Badges in README',
      2,
      2,
      hasBadges,
      hasBadges ? 'Badge images detected in README.' : 'No badge images detected.',
      'Add shields.io badges for version, license, and CI status.',
      'low'
    )
  )
  checks.push(
    check(
      'r-images',
      'Images or screenshots',
      1,
      1,
      hasImages,
      hasImages ? 'Images detected in README.' : 'No images detected.',
      'Add a screenshot or demo GIF to the README.',
      'low'
    )
  )
  checks.push(
    check(
      'r-toc',
      'Table of contents',
      2,
      2,
      hasToc,
      hasToc ? 'Table of contents detected.' : 'No table of contents found.',
      'Add a "## Table of Contents" section linking to major headings.',
      'low'
    )
  )

  // ---------- Licence (max 15) ----------
  checks.push(
    check(
      'lic-file',
      'License file present',
      10,
      10,
      hasLicenseFile,
      hasLicenseFile ? 'LICENSE/LICENCE file found.' : 'No LICENSE file found.',
      'Add a LICENSE file (e.g. MIT, Apache-2.0) to the repository root.',
      'high'
    )
  )
  checks.push(
    check(
      'lic-pkg',
      'License field in package.json',
      5,
      5,
      hasLicenseField,
      hasLicenseField ? `package.json declares license: ${pkg.license}.` : 'package.json has no license field.',
      'Add a "license" field to package.json.',
      'medium'
    )
  )

  // ---------- Contributing (max 12) ----------
  checks.push(
    check(
      'contrib-file',
      'Contributing guide',
      8,
      8,
      hasContributing,
      hasContributing ? 'CONTRIBUTING.md found.' : 'No CONTRIBUTING.md found.',
      'Add CONTRIBUTING.md with setup and pull-request instructions.',
      'medium'
    )
  )
  checks.push(
    check(
      'contrib-conduct',
      'Code of conduct',
      4,
      4,
      hasConduct,
      hasConduct ? 'Code of conduct file found.' : 'No code of conduct found.',
      'Add CODE_OF_CONDUCT.md to set community expectations.',
      'medium'
    )
  )

  // ---------- Issue Templates (max 12) ----------
  checks.push(
    check(
      'issues-templates',
      'Issue templates present',
      8,
      8,
      issueTemplates.length > 0,
      issueTemplates.length > 0
        ? `${issueTemplates.length} issue template(s) found in .github/ISSUE_TEMPLATE/.`
        : 'No issue templates found in .github/ISSUE_TEMPLATE/.',
      'Add .github/ISSUE_TEMPLATE/bug_report.md and feature_request.md.',
      'medium'
    )
  )
  checks.push(
    check(
      'issues-multiple',
      'Multiple issue templates',
      4,
      4,
      issueTemplates.length >= 2,
      issueTemplates.length >= 2 ? 'Multiple issue templates found.' : 'Only one (or zero) issue template(s) found.',
      'Add templates for bugs, features, and questions.',
      'low'
    )
  )

  // ---------- Tests (max 14) ----------
  checks.push(
    check(
      'tests-exist',
      'Test files present',
      6,
      6,
      testFiles.length > 0,
      testFiles.length > 0 ? `${testFiles.length} test file(s) detected.` : 'No test files detected.',
      'Add tests (e.g. tests/*.test.js or __tests__/).',
      'high'
    )
  )
  checks.push(
    check(
      'tests-script',
      'Test script in package.json',
      5,
      5,
      hasTestScript,
      hasTestScript ? `Test script: "${scripts.test}".` : 'No "test" script in package.json.',
      'Add a "test" script to package.json scripts.',
      'high'
    )
  )
  checks.push(
    check(
      'tests-coverage',
      'Coverage configured',
      3,
      3,
      hasCoverageHint,
      hasCoverageHint ? 'Coverage hints detected.' : 'No coverage configuration detected.',
      'Add a coverage threshold/config (e.g. vitest coverage or nyc).',
      'low'
    )
  )

  // ---------- Continuous Integration (max 12) ----------
  checks.push(
    check(
      'ci-workflows',
      'GitHub Actions workflows',
      8,
      8,
      workflows.length > 0,
      workflows.length > 0 ? `${workflows.length} workflow file(s) in .github/workflows/.` : 'No GitHub Actions workflows found.',
      'Add .github/workflows/ci.yml to run tests on push and pull requests.',
      'high'
    )
  )
  checks.push(
    check(
      'ci-other',
      'Other CI configuration',
      4,
      4,
      otherCi,
      otherCi ? 'Alternative CI config detected.' : 'No alternative CI config found.',
      'Add CI config (Travis, CircleCI, GitLab CI, Azure Pipelines) if not using GitHub Actions.',
      'low'
    )
  )

  // ---------- Documentation (max 10) ----------
  checks.push(
    check(
      'docs-dir',
      'Documentation folder',
      6,
      6,
      hasDocsDir,
      hasDocsDir ? 'docs/ folder found.' : 'No docs/ folder found.',
      'Add a docs/ folder with guides and API references.',
      'medium'
    )
  )
  checks.push(
    check(
      'docs-api',
      'API documentation',
      4,
      4,
      hasApiDoc,
      hasApiDoc ? 'API/reference documentation found.' : 'No API documentation found.',
      'Add docs/api.md or docs/reference.md.',
      'low'
    )
  )

  // ---------- Badges (max 10) ----------
  checks.push(
    check(
      'badge-npm',
      'npm version badge',
      3,
      3,
      badgeNpm,
      badgeNpm ? 'npm version badge detected.' : 'No npm version badge.',
      'Add an npm version badge to the README.',
      'low'
    )
  )
  checks.push(
    check(
      'badge-ci',
      'CI badge',
      3,
      3,
      badgeCi,
      badgeCi ? 'CI badge detected.' : 'No CI badge.',
      'Add a CI status badge to the README.',
      'low'
    )
  )
  checks.push(
    check(
      'badge-license',
      'License badge',
      2,
      2,
      badgeLicense,
      badgeLicense ? 'License badge detected.' : 'No license badge.',
      'Add a license badge to the README.',
      'low'
    )
  )
  checks.push(
    check(
      'badge-coverage',
      'Coverage badge',
      2,
      2,
      badgeCoverage,
      badgeCoverage ? 'Coverage badge detected.' : 'No coverage badge.',
      'Add a test coverage badge to the README.',
      'low'
    )
  )

  // ---------- Folder Structure (max 10) ----------
  checks.push(
    check(
      'struct-src',
      'src/ folder',
      3,
      3,
      hasSrc,
      hasSrc ? 'src/ folder found.' : 'No src/ folder.',
      'Add a src/ folder for source code.',
      'medium'
    )
  )
  checks.push(
    check(
      'struct-tests',
      'tests/ folder',
      3,
      3,
      hasTestsDir,
      hasTestsDir ? 'tests/ or __tests__/ found.' : 'No tests folder.',
      'Add a tests/ folder for automated tests.',
      'medium'
    )
  )
  checks.push(
    check(
      'struct-github',
      '.github/ folder',
      2,
      2,
      hasGithub,
      hasGithub ? '.github/ folder found.' : 'No .github/ folder.',
      'Add .github/ for issue templates and workflows.',
      'low'
    )
  )
  checks.push(
    check(
      'struct-config',
      'Root config files',
      2,
      2,
      hasRootConfig,
      hasRootConfig ? 'Root configuration files present.' : 'No root config files detected.',
      'Add tsconfig.json, ESLint config, or equivalent.',
      'low'
    )
  )

  const categories: CategoryScore[] = [
    { id: 'readme', title: 'README Quality', checks: checks.filter((c) => c.id.startsWith('r-')) },
    { id: 'licence', title: 'Licence', checks: checks.filter((c) => c.id.startsWith('lic-')) },
    { id: 'contributing', title: 'Contributing Guide', checks: checks.filter((c) => c.id.startsWith('contrib-')) },
    { id: 'issueTemplates', title: 'Issue Templates', checks: checks.filter((c) => c.id.startsWith('issues-')) },
    { id: 'tests', title: 'Tests', checks: checks.filter((c) => c.id.startsWith('tests-')) },
    { id: 'ci', title: 'Continuous Integration', checks: checks.filter((c) => c.id.startsWith('ci-')) },
    { id: 'docs', title: 'Documentation', checks: checks.filter((c) => c.id.startsWith('docs-')) },
    { id: 'badges', title: 'Badges', checks: checks.filter((c) => c.id.startsWith('badge-')) },
    { id: 'structure', title: 'Folder Structure', checks: checks.filter((c) => c.id.startsWith('struct-')) },
  ]

  const total = categories.reduce(
    (sum, cat) => sum + cat.checks.reduce((s, c) => s + (c.passed ? c.points : 0), 0),
    0
  )
  const maxTotal = categories.reduce(
    (sum, cat) => sum + cat.checks.reduce((s, c) => s + c.maxPoints, 0),
    0
  )
  const percentage = maxTotal > 0 ? Math.round((total / maxTotal) * 100) : 0

  return {
    projectId: project.id,
    generatedAt: Date.now(),
    categories,
    total,
    maxTotal,
    grade: gradeFor(percentage),
    percentage,
  }
}

function gradeFor(p: number): string {
  if (p >= 95) return 'A+'
  if (p >= 90) return 'A'
  if (p >= 85) return 'A-'
  if (p >= 80) return 'B+'
  if (p >= 75) return 'B'
  if (p >= 70) return 'B-'
  if (p >= 65) return 'C+'
  if (p >= 60) return 'C'
  if (p >= 55) return 'C-'
  if (p >= 50) return 'D+'
  if (p >= 45) return 'D'
  return 'F'
}

export function failedChecks(report: ScoreReport): CheckResult[] {
  return report.categories
    .flatMap((cat) => cat.checks.filter((c) => !c.passed))
    .sort((a, b) => {
      const o = IMPACT_ORDER[a.impact] - IMPACT_ORDER[b.impact]
      if (o !== 0) return o
      return (b.maxPoints - b.points) - (a.maxPoints - a.points) || a.label.localeCompare(b.label)
    })
}

export function categoryScore(cat: CategoryScore): { score: number; max: number; pct: number } {
  const score = cat.checks.reduce((s, c) => s + (c.passed ? c.points : 0), 0)
  const max = cat.checks.reduce((s, c) => s + c.maxPoints, 0)
  return { score, max, pct: max > 0 ? Math.round((score / max) * 100) : 0 }
}

export function gradeColor(grade: string): string {
  switch (grade[0]) {
    case 'A':
      return 'text-green-600 bg-green-50 border-green-200'
    case 'B':
      return 'text-yellow-700 bg-yellow-50 border-yellow-200'
    case 'C':
      return 'text-orange-700 bg-orange-50 border-orange-200'
    case 'D':
      return 'text-red-600 bg-red-50 border-red-200'
    default:
      return 'text-slate-700 bg-slate-100 border-slate-200'
  }
}

export function gradeTailwind(grade: string): string {
  switch (grade[0]) {
    case 'A':
      return 'bg-green-600'
    case 'B':
      return 'bg-yellow-500'
    case 'C':
      return 'bg-orange-500'
    case 'D':
      return 'bg-red-500'
    default:
      return 'bg-slate-500'
  }
}

export function impactColor(impact: Impact): string {
  switch (impact) {
    case 'high':
      return 'text-red-600 bg-red-50 border-red-200'
    case 'medium':
      return 'text-amber-700 bg-amber-50 border-amber-200'
    case 'low':
      return 'text-slate-600 bg-slate-50 border-slate-200'
  }
}
