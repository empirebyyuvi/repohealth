# RepoHealth

Client-side repository health scoring and professional README generator. Paste a file list, `package.json`, and README text, get a transparent 0–100 health score with per-check explanations, and generate a copy-ready README with live Markdown preview — all in your browser, with no accounts, no API keys, and no external APIs.

## Why developers would star it

Most "repo health" tools require a GitHub token, scrape public APIs, or send your repository metadata to a third-party server. RepoHealth does none of that. It runs entirely in the browser: you paste what you have (a file list, a `package.json`, a README), it scores it against plain, published rules, and writes a new README for you. It is useful for open-source maintainers polishing a project before launch, for developers auditing a fork or template, and for anyone who wants a README generated from local files without creating accounts or leaking repo shapes to external services.

## Features

- **Local scoring engine** — nine transparent categories: README quality, licence, contributing guide, issue templates, tests, continuous integration, documentation, badges, and folder structure. Every point is explained with a reason and a fix-it suggestion.
- **Fix-it checklist** — missing items sorted by impact (high, medium, low) so you know what to tackle first.
- **README generator** — produces a complete README with badges, table of contents, installation, usage, features, health score table, fix-it checklist, project structure tree, contributing, and license sections.
- **Live Markdown preview** — edit the generated README and see the rendered output side by side.
- **Multiple saved projects** — create, edit, and delete projects; all saved to your browser's `localStorage`.
- **Import / export** — back up or share projects as JSON; import sample or exported projects into any instance.
- **Three original sample projects** pre-loaded (a React component library, a Node CLI tool, and a Python data package) so you can explore the scoring immediately.
- **No server, no network** — zero external requests, zero API keys, zero third-party tracking.

## Tech stack

- React 19 with TypeScript (strict)
- Vite
- Tailwind CSS
- Custom, dependency-free Markdown renderer and SVG charts (no charting or Markdown libraries)
- `localStorage` persistence

## Setup / run instructions

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev

# Build for production
npm run build

# Preview the production build locally
npm run preview
```

No environment variables, no build-time secrets, and no network access are required. Open `http://localhost:5173` (or the printed dev URL) and start adding projects.

## Folder structure

```
repohealth/
├── index.html              # Entry HTML
├── README.md               # This file
├── package.json            # Scripts and dependencies
├── tsconfig.json           # Strict TypeScript configuration
├── vite.config.ts          # Vite configuration
├── dist/                   # Production build output
└── src/
    ├── main.tsx            # React entry point
    ├── App.tsx             # View router and global state
    ├── index.css           # Tailwind imports + Markdown preview styles
    ├── types.ts            # TypeScript data model
    ├── storage.ts          # localStorage persistence, import/export, seed data
    ├── scoring.ts          # Transparent health-scoring engine
    ├── generator.ts        # README.md generator and tech-stack detection
    ├── markdown.ts         # Client-side Markdown to HTML renderer
    ├── utils/cn.ts         # Tailwind class helper
    └── components/
        ├── Layout.tsx      # Shell header and navigation
        ├── Dashboard.tsx   # Project list with per-project grade chips
        ├── ProjectEditor.tsx  # Editable fields, file list, package.json, README
        ├── Report.tsx      # Health score view + README generator with live preview
        ├── RadarChart.tsx  # SVG category score radar chart
        └── BarChart.tsx    # SVG per-category bar chart
```

## Data model

- `Project` — id, name, description, owner, tags, file paths (`files`), raw `package.json`, raw README text, `createdAt`, `updatedAt`.
- `CheckResult` — label, points earned, max points, pass/fail, human-readable explanation, fix-it suggestion, impact level.
- `ScoreReport` — per-category checks, total score, max total, percentage, letter grade (A+–F), generated timestamp.

All data lives in `localStorage` under the key `repohub_projects_v1`. Export/import uses plain JSON.

## Scoring rules

Total: 125 points across nine categories. Each check lists exactly what is looked for, why it matters, and how to fix it.

| Category | Max | What is checked |
|---|---:|---|
| README Quality | 30 | Root README present; length ≥300 and ≥1000 chars; Installation, Usage, Features, License sections; badges; images; table of contents |
| Licence | 15 | LICENSE/LICENCE file in root; `license` field in package.json |
| Contributing Guide | 12 | CONTRIBUTING.md; code of conduct file |
| Issue Templates | 12 | Templates in `.github/ISSUE_TEMPLATE/`; two or more templates |
| Tests | 14 | Test files (`*.test.*`, `__tests__/`, `tests/`); `test` script in package.json; coverage hints |
| Continuous Integration | 12 | GitHub Actions workflows; other CI configs (Travis, CircleCI, GitLab CI, Azure Pipelines) |
| Documentation | 10 | `docs/` folder; API/reference documentation |
| Badges | 10 | npm version, CI status, licence, and coverage badges in README |
| Folder Structure | 10 | `src/`, tests folder, `.github/`, root config files |

Grade bands: A+ ≥95%, A ≥90%, A- ≥85%, B+ ≥80%, B ≥75%, B- ≥70%, C+ ≥65%, C ≥60%, C- ≥55%, D+ ≥50%, D ≥45%, F <45%.

The fix-it checklist lists every failed check, sorted first by impact (high → medium → low) then by points at stake, so the highest-value improvements appear first.

## Roadmap

- Detect tech stack and test frameworks more deeply (e.g. Vitest vs Jest vs pytest)
- Suggest category-specific README section templates from the scored project
- Dark theme toggle and compact/dense UI modes
- Save report snapshots per project to track health over time
- Pre-commit / CI-friendly JSON report export for automation

## Limitations

- No live connection to GitHub or any other forge: scoring is based only on the file names and text you provide, so it cannot verify stars, forks, releases, or actual CI execution.
- `localStorage` is browser-specific and can be cleared by the user; use Export JSON to back up projects.
- File detection is path-based, not content-based: a file named `README.md` counts even if empty, and a `test` script is counted even if it would fail.
- Generated README badges link to `shields.io` images; those images load from the user's browser when the README is viewed elsewhere — RepoHealth itself never calls any external service.
- Sample project content is original and generic; it is not affiliated with any real repository.

## License

MIT. Built as open-source developer tooling; no accounts, no paid services, no external APIs.
> Built with AI assistance via Arena, maintained by empirebyyuvi.
