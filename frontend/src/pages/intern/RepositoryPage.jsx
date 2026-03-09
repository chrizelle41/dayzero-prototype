import { useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { getInternProfileKey, getStorageJson } from '../../services/storage'
import { ensureRepoForCareerTrack, getRepoState } from '../../services/taskService'

// ─── Hardcoded AI review comments per track ───────────────────────────────────

const AI_REVIEWS = {
  'Backend Engineering': [
    { id: 'ai-1', scope: 'Repository', file: null, severity: 'info', bot: 'DayZero AI', avatar: '🤖', time: '2 hours ago',
      message: 'Overall repo structure looks good. Consider adding a `.gitignore` to exclude build artifacts (`/target`, `*.class`) and a `CONTRIBUTING.md` to document team conventions.' },
    { id: 'ai-2', scope: 'File', file: 'src/services/BillingService.java', severity: 'warning', bot: 'DayZero AI', avatar: '🤖', time: '1 hour ago',
      message: '`health()` returns a plain `String`. For production-readiness, return a structured JSON response with a timestamp and service name — this makes it compatible with health-check aggregators like Kubernetes probes.' },
    { id: 'ai-3', scope: 'File', file: 'src/config/application.properties', severity: 'critical', bot: 'DayZero AI', avatar: '🤖', time: '45 min ago',
      message: '⚠️ Security risk: DB credentials are hardcoded in `application.properties`. In production, inject via environment variables or a secrets manager. Never commit credentials to source control.' },
    { id: 'ai-4', scope: 'Repository', file: null, severity: 'suggestion', bot: 'DayZero AI', avatar: '🤖', time: '30 min ago',
      message: 'Code quality estimate: 4/10 for this stage. Priority improvements: (1) add input validation, (2) introduce structured logging with SLF4J, (3) write at least one unit test per public method using JUnit 5.' },
  ],
  'DevOps / CI/CD': [
    { id: 'ai-1', scope: 'Repository', file: null, severity: 'info', bot: 'DayZero AI', avatar: '🤖', time: '2 hours ago',
      message: 'Pipeline template is a great start. Consider separating lint, test, and deploy into distinct stages so failures are isolated and easier to diagnose.' },
    { id: 'ai-2', scope: 'File', file: 'README.md', severity: 'suggestion', bot: 'DayZero AI', avatar: '🤖', time: '1 hour ago',
      message: 'README is missing a Runbook section. Include steps for rolling back a bad deployment and escalation contacts. This is standard for any production-facing service.' },
    { id: 'ai-3', scope: 'Repository', file: null, severity: 'warning', bot: 'DayZero AI', avatar: '🤖', time: '20 min ago',
      message: 'No monitoring or alerting config detected. Add at least a /health endpoint check and an alert for pipeline failure duration > 5 minutes.' },
  ],
  'Data Engineering': [
    { id: 'ai-1', scope: 'Repository', file: null, severity: 'info', bot: 'DayZero AI', avatar: '🤖', time: '3 hours ago',
      message: 'Schema definitions are present but lack version annotations. Consider adopting a schema registry pattern (e.g., Avro + Schema Registry) for production data pipelines.' },
    { id: 'ai-2', scope: 'File', file: 'README.md', severity: 'suggestion', bot: 'DayZero AI', avatar: '🤖', time: '1 hour ago',
      message: 'Document the data flow diagram in the README — source → transform → sink. This helps future engineers onboard faster and reduces incidents from misunderstood pipelines.' },
    { id: 'ai-3', scope: 'Repository', file: null, severity: 'warning', bot: 'DayZero AI', avatar: '🤖', time: '40 min ago',
      message: 'Data quality gap: No validation checks on ingested data. Add at minimum: null checks, type coercion guards, and a dead-letter queue for malformed records.' },
  ],
  default: [
    { id: 'ai-1', scope: 'Repository', file: null, severity: 'info', bot: 'DayZero AI', avatar: '🤖', time: '2 hours ago',
      message: 'Repository initialized. Start by completing the README with context, setup instructions, and links to the relevant task ticket.' },
  ],
}

// ─── Hardcoded issues per track ───────────────────────────────────────────────

const TRACK_ISSUES = {
  'Backend Engineering': [
    { id: 'I-1', title: 'Add input validation to BillingService.process()', labels: ['bug', 'priority:high'], state: 'open', author: 'mentor-bot', comments: 3, opened: '3 days ago' },
    { id: 'I-2', title: 'Implement structured logging across all service methods', labels: ['enhancement'], state: 'open', author: 'mentor-bot', comments: 1, opened: '2 days ago' },
    { id: 'I-3', title: 'DatabaseConfig.initialize() swallows exceptions silently', labels: ['bug'], state: 'open', author: 'dayzero-ai', comments: 2, opened: '1 day ago' },
    { id: 'I-4', title: 'Update README with local setup instructions', labels: ['documentation', 'good first issue'], state: 'closed', author: 'mentor-bot', comments: 0, opened: '5 days ago' },
    { id: 'I-5', title: 'BillingService health() should return structured JSON', labels: ['enhancement'], state: 'open', author: 'dayzero-ai', comments: 1, opened: '6 hours ago' },
  ],
  'DevOps / CI/CD': [
    { id: 'I-1', title: 'Pipeline does not fail fast on lint errors', labels: ['bug', 'priority:high'], state: 'open', author: 'mentor-bot', comments: 2, opened: '2 days ago' },
    { id: 'I-2', title: 'Add rollback stage to deployment pipeline', labels: ['enhancement'], state: 'open', author: 'mentor-bot', comments: 4, opened: '3 days ago' },
    { id: 'I-3', title: 'Missing health check in deployment config', labels: ['bug'], state: 'open', author: 'dayzero-ai', comments: 1, opened: '1 day ago' },
    { id: 'I-4', title: 'Document environment variables in README', labels: ['documentation', 'good first issue'], state: 'closed', author: 'mentor-bot', comments: 0, opened: '4 days ago' },
  ],
  'Data Engineering': [
    { id: 'I-1', title: 'Ingestion pipeline has no null-check guards', labels: ['bug', 'priority:high'], state: 'open', author: 'mentor-bot', comments: 2, opened: '2 days ago' },
    { id: 'I-2', title: 'Add dead-letter queue for malformed records', labels: ['enhancement'], state: 'open', author: 'dayzero-ai', comments: 3, opened: '3 days ago' },
    { id: 'I-3', title: 'Schema version not tracked in metadata', labels: ['enhancement'], state: 'open', author: 'mentor-bot', comments: 1, opened: '1 day ago' },
    { id: 'I-4', title: 'Update README with data flow diagram', labels: ['documentation', 'good first issue'], state: 'closed', author: 'dayzero-ai', comments: 0, opened: '5 days ago' },
  ],
}

// ─── Style maps ──────────────────────────────────────────────────────────────

const LABEL_COLORS = {
  'bug':              { bg: 'rgba(248,113,113,0.15)', border: 'rgba(248,113,113,0.4)', color: '#fca5a5' },
  'priority:high':    { bg: 'rgba(251,146,60,0.15)',  border: 'rgba(251,146,60,0.4)',  color: '#fdba74' },
  'enhancement':      { bg: 'rgba(129,140,248,0.15)', border: 'rgba(129,140,248,0.4)', color: '#a5b4fc' },
  'documentation':    { bg: 'rgba(34,211,238,0.12)',  border: 'rgba(34,211,238,0.35)', color: '#67e8f9' },
  'good first issue': { bg: 'rgba(52,211,153,0.12)',  border: 'rgba(52,211,153,0.35)', color: '#6ee7b7' },
}

const SEVERITY_STYLE = {
  critical:   { color: '#f87171', border: 'rgba(248,113,113,0.25)', bg: 'rgba(248,113,113,0.06)', icon: '🔴' },
  warning:    { color: '#fbbf24', border: 'rgba(251,191,36,0.25)',  bg: 'rgba(251,191,36,0.06)',  icon: '🟡' },
  info:       { color: '#818cf8', border: 'rgba(129,140,248,0.25)', bg: 'rgba(129,140,248,0.06)', icon: '🔵' },
  suggestion: { color: '#34d399', border: 'rgba(52,211,153,0.25)',  bg: 'rgba(52,211,153,0.06)',  icon: '💡' },
}

// ─── Repo list builder ────────────────────────────────────────────────────────

function detectLanguage(track) {
  if (track?.includes('Backend'))  return { label: 'Java',       color: '#f89820' }
  if (track?.includes('Frontend')) return { label: 'TypeScript', color: '#3178c6' }
  if (track?.includes('DevOps'))   return { label: 'YAML',       color: '#a78bfa' }
  if (track?.includes('Data'))     return { label: 'Python',     color: '#3b82f6' }
  return { label: 'Java', color: '#f89820' }
}

function slugify(str, prefix) {
  return `${prefix}-${str.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim().split(/\s+/).slice(0, 4).join('-')}`
}

function buildRepoList(profile, repo) {
  const pref  = profile?.learningPreference ?? 'weekly'
  const track = repo?.track ?? profile?.primaryTrack ?? 'Backend Engineering'
  const plan  = profile?.generatedPlan
  const w1    = plan?.week1 ?? []
  const w2    = plan?.week2 ?? []
  const lang  = detectLanguage(track)

  if (pref === 'daily') {
    const allTasks = [...w1, ...w2]
    return allTasks.map((task, i) => ({
      id: `day-${i + 1}`,
      name: slugify(task, `day-${String(i + 1).padStart(2, '0')}`),
      description: task,
      language: lang,
      isActive: i === 0,
      week: i < 5 ? 1 : 2,
      day: i + 1,
      lastCommit: i === 0 ? (repo?.commits?.[0]?.message ?? 'Initial setup') : null,
      updatedAt: i === 0 ? 'today' : `${i + 1} days ago`,
      files: i === 0 ? Object.keys(repo?.files ?? {}).length : 0,
      commits: i === 0 ? (repo?.commits?.length ?? 0) : 0,
      issues: i === 0 ? (TRACK_ISSUES[track]?.filter(x => x.state === 'open').length ?? 0) : 0,
      repoFiles: i === 0 ? (repo?.files ?? {}) : {},
      repoCommits: i === 0 ? (repo?.commits ?? []) : [],
      repoPRs: i === 0 ? (repo?.pullRequests ?? []) : [],
    }))
  }

  // weekly: 2 repos
  return [
    {
      id: 'week-1',
      name: 'week-1-foundation',
      description: w1[0] ? `Week 1 project — ${w1[0]}` : 'Week 1 Foundation project',
      language: lang,
      isActive: true,
      week: 1, day: null,
      lastCommit: repo?.commits?.[0]?.message ?? 'Initial setup',
      updatedAt: 'today',
      files: Object.keys(repo?.files ?? {}).length,
      commits: repo?.commits?.length ?? 0,
      issues: TRACK_ISSUES[track]?.filter(x => x.state === 'open').length ?? 0,
      repoFiles: repo?.files ?? {},
      repoCommits: repo?.commits ?? [],
      repoPRs: repo?.pullRequests ?? [],
    },
    {
      id: 'week-2',
      name: 'week-2-application',
      description: w2[0] ? `Week 2 project — ${w2[0]}` : 'Week 2 Application project',
      language: lang,
      isActive: false,
      week: 2, day: null,
      lastCommit: null,
      updatedAt: 'starts in 5 days',
      files: 0, commits: 0, issues: 0,
      repoFiles: {}, repoCommits: [], repoPRs: [],
    },
  ]
}

// ─── Helper ──────────────────────────────────────────────────────────────────

function getFileIcon(name) {
  if (name.endsWith('.java'))                            return '☕'
  if (name.endsWith('.jsx') || name.endsWith('.tsx'))   return '⚛️'
  if (name.endsWith('.js')  || name.endsWith('.ts'))    return '📜'
  if (name.endsWith('.md'))                             return '📄'
  if (name.endsWith('.css'))                            return '🎨'
  if (name.endsWith('.json'))                           return '{ }'
  if (name.endsWith('.yaml') || name.endsWith('.yml'))  return '⚙️'
  if (name.endsWith('.properties'))                     return '⚙️'
  if (name.endsWith('.py'))                             return '🐍'
  return '📄'
}

// ─── Repo card (list view) ───────────────────────────────────────────────────

function RepoCard({ repo, onEnter }) {
  return (
    <div className="rp-repo-card" onClick={() => onEnter(repo)}>
      <div className="rp-repo-card__top">
        <div className="rp-repo-card__name-row">
          <span className="rp-repo-card__folder">📁</span>
          <button type="button" className="rp-repo-card__name">{repo.name}</button>
          {repo.isActive
            ? <span className="rp-repo-card__active-pill">active</span>
            : <span className="rp-repo-card__locked-pill">upcoming</span>
          }
        </div>
        {repo.description && <p className="rp-repo-card__desc">{repo.description}</p>}
      </div>

      <div className="rp-repo-card__meta">
        <span className="rp-repo-card__lang" style={{ '--lang-color': repo.language.color }}>
          <span className="rp-repo-card__lang-dot" />
          {repo.language.label}
        </span>
        {repo.commits > 0 && (
          <span className="rp-repo-card__stat">⟳ {repo.commits} commit{repo.commits !== 1 ? 's' : ''}</span>
        )}
        {repo.issues > 0 && (
          <span className="rp-repo-card__stat">◎ {repo.issues} open issue{repo.issues !== 1 ? 's' : ''}</span>
        )}
        {repo.lastCommit && (
          <span className="rp-repo-card__commit-msg">
            {repo.lastCommit.length > 55 ? repo.lastCommit.slice(0, 55) + '…' : repo.lastCommit}
          </span>
        )}
        <span className="rp-repo-card__updated">Updated {repo.updatedAt}</span>
      </div>
    </div>
  )
}

// ─── Files tab ───────────────────────────────────────────────────────────────

function FileTree({ files, activeFile, onSelect }) {
  if (!files || Object.keys(files).length === 0) {
    return <p className="rp-muted rp-muted--padded">No files in this repository yet.</p>
  }

  // Group into dir buckets
  const tree = {}
  Object.keys(files).forEach((path) => {
    const parts = path.split('/')
    const dir = parts.length === 1 ? '' : parts.slice(0, -1).join('/')
    tree[dir] = tree[dir] || []
    tree[dir].push(path)
  })

  return (
    <div className="rp-filetree">
      <div className="rp-filetree__header">
        <span className="rp-filetree__col--name">Name</span>
        <span className="rp-filetree__col--msg">Last commit message</span>
        <span className="rp-filetree__col--age">Age</span>
      </div>
      {Object.keys(tree).sort().map((dir) => (
        <div key={dir || 'root'}>
          {dir && (
            <div className="rp-filetree__dir-row">
              <span>📂</span>
              <span className="rp-filetree__dir-name">{dir}</span>
              <span className="rp-filetree__col--msg" />
              <span className="rp-filetree__col--age" />
            </div>
          )}
          {tree[dir].map((filePath) => {
            const fileName = filePath.split('/').pop()
            return (
              <button
                key={filePath}
                type="button"
                className={`rp-filetree__file-row${activeFile === filePath ? ' rp-filetree__file-row--active' : ''}`}
                onClick={() => onSelect(filePath)}
              >
                <span>{getFileIcon(fileName)}</span>
                <span className="rp-filetree__col--name rp-filetree__file-name">{fileName}</span>
                <span className="rp-filetree__col--msg rp-filetree__file-msg">Initial setup</span>
                <span className="rp-filetree__col--age">today</span>
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}

function FilesTab({ repo, activeFile, onSelect }) {
  const files   = repo.repoFiles ?? {}
  const content = activeFile ? files[activeFile] : null

  return (
    <div className="rp-files-tab">
      <FileTree files={files} activeFile={activeFile} onSelect={onSelect} />
      {activeFile && content !== undefined && (
        <div className="rp-file-viewer">
          <div className="rp-file-viewer__bar">
            <span className="rp-file-viewer__name">
              {getFileIcon(activeFile.split('/').pop())}&nbsp;{activeFile}
            </span>
            <span className="rp-file-viewer__lines">{content.split('\n').length} lines</span>
          </div>
          <pre className="rp-file-viewer__code">
            {content.split('\n').map((line, i) => (
              <div key={i} className="rp-file-viewer__line">
                <span className="rp-file-viewer__ln">{i + 1}</span>
                <span className="rp-file-viewer__src">{line}</span>
              </div>
            ))}
          </pre>
        </div>
      )}
    </div>
  )
}

// ─── Commits tab ─────────────────────────────────────────────────────────────

function CommitsTab({ commits }) {
  if (!commits || commits.length === 0) {
    return (
      <div className="rp-empty-tab">
        <span className="rp-empty-tab__icon">⟳</span>
        <p className="rp-empty-tab__msg">No commits yet</p>
        <p className="rp-muted">Commits will appear here once you start working on tasks.</p>
      </div>
    )
  }
  return (
    <div className="rp-commits-tab">
      {commits.map((c, i) => (
        <div key={c.id ?? i} className="rp-commit-row">
          <span className="rp-commit-row__avatar">🧑‍💻</span>
          <div className="rp-commit-row__body">
            <p className="rp-commit-row__msg">{c.message}</p>
            <p className="rp-commit-row__meta">
              <span className="rp-commit-row__author">intern</span>&nbsp;committed&nbsp;·&nbsp;
              {c.changedFile && <><span className="rp-commit-row__file">{c.changedFile}</span>&nbsp;·&nbsp;</>}
              <span>{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'today'}</span>
            </p>
          </div>
          <span className="rp-commit-row__hash">
            {(c.id ?? '').length > 2 ? (c.id ?? '').slice(-8) : `c${String(i).padStart(7, '0')}`}
          </span>
        </div>
      ))}
    </div>
  )
}

// ─── Issues tab ──────────────────────────────────────────────────────────────

function IssuesTab({ track }) {
  const issues = TRACK_ISSUES[track] ?? TRACK_ISSUES['Backend Engineering']
  const [filter, setFilter] = useState('open')

  const filtered    = issues.filter((i) => filter === 'all' || i.state === filter)
  const openCount   = issues.filter((i) => i.state === 'open').length
  const closedCount = issues.filter((i) => i.state === 'closed').length

  return (
    <div className="rp-issues-tab">
      <div className="rp-issues-tab__bar">
        <div className="rp-issues-tab__filters">
          {[['open', `◎ ${openCount} Open`], ['closed', `✓ ${closedCount} Closed`], ['all', 'All']].map(([val, label]) => (
            <button
              key={val}
              type="button"
              className={`rp-issues-tab__filter${filter === val ? ' rp-issues-tab__filter--active' : ''}`}
              onClick={() => setFilter(val)}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="rp-muted" style={{ fontSize: '0.75rem' }}>Auto-generated by mentor-bot &amp; DayZero AI</span>
      </div>

      <div className="rp-issue-list">
        {filtered.map((issue) => (
          <div key={issue.id} className="rp-issue-row">
            <span className={`rp-issue-row__state rp-issue-row__state--${issue.state}`}>
              {issue.state === 'open' ? '◎' : '✓'}
            </span>
            <div className="rp-issue-row__body">
              <div className="rp-issue-row__title-row">
                <span className="rp-issue-row__title">{issue.title}</span>
                <span className="rp-issue-row__labels">
                  {issue.labels.map((l) => {
                    const s = LABEL_COLORS[l] ?? { bg: 'rgba(100,116,139,0.15)', border: 'rgba(100,116,139,0.3)', color: '#94a3b8' }
                    return (
                      <span key={l} className="rp-issue-label"
                        style={{ '--lb-bg': s.bg, '--lb-border': s.border, '--lb-color': s.color }}>
                        {l}
                      </span>
                    )
                  })}
                </span>
              </div>
              <p className="rp-issue-row__meta">
                {issue.id} · opened {issue.opened} by <strong>{issue.author}</strong>
                {issue.comments > 0 && <>&nbsp;·&nbsp;💬 {issue.comments}</>}
              </p>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="rp-muted rp-muted--padded">No {filter} issues.</p>
        )}
      </div>
    </div>
  )
}

// ─── AI Review tab ───────────────────────────────────────────────────────────

function AiReviewTab({ track }) {
  const comments = AI_REVIEWS[track] ?? AI_REVIEWS.default
  return (
    <div className="rp-ai-tab">
      <div className="rp-ai-tab__header">
        <div className="rp-ai-tab__title-row">
          <span className="rp-ai-tab__badge">🤖 DayZero AI</span>
          <span className="rp-ai-tab__sub">Automated code analysis</span>
        </div>
        <p className="rp-muted" style={{ fontSize: '0.75rem' }}>Updated just now · {comments.length} comment{comments.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="rp-ai-comments">
        {comments.map((c) => {
          const sev = SEVERITY_STYLE[c.severity] ?? SEVERITY_STYLE.info
          return (
            <div key={c.id} className="rp-ai-comment"
              style={{ '--sev-color': sev.color, '--sev-border': sev.border, '--sev-bg': sev.bg }}>
              <div className="rp-ai-comment__left">
                <span className="rp-ai-comment__avatar">{c.avatar}</span>
                <div className="rp-ai-comment__thread" />
              </div>
              <div className="rp-ai-comment__body">
                <div className="rp-ai-comment__top">
                  <span className="rp-ai-comment__author">{c.bot}</span>
                  {c.file && <span className="rp-ai-comment__file">→ {c.file}</span>}
                  <span className="rp-ai-comment__scope">{c.scope}</span>
                  <span className="rp-ai-comment__sev">{sev.icon} {c.severity}</span>
                  <span className="rp-muted" style={{ marginLeft: 'auto', fontSize: '0.73rem' }}>{c.time}</span>
                </div>
                <p className="rp-ai-comment__text">{c.message}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Repo detail view ─────────────────────────────────────────────────────────

const TABS = [
  { id: 'files',     label: '📁 Files' },
  { id: 'issues',    label: '◎ Issues' },
  { id: 'commits',   label: '⟳ Commits' },
  { id: 'ai-review', label: '🤖 AI Review' },
]

function RepoDetailView({ repo, track, onBack }) {
  const [activeTab, setActiveTab]   = useState('files')
  const [activeFile, setActiveFile] = useState(() => Object.keys(repo.repoFiles ?? {})[0] ?? null)

  const openIssues = (TRACK_ISSUES[track] ?? []).filter((i) => i.state === 'open').length
  const commits    = repo.repoCommits ?? []

  return (
    <div className="rp-detail">
      {/* Breadcrumb */}
      <div className="rp-detail__crumb">
        <button type="button" className="rp-detail__crumb-back" onClick={onBack}>← Repositories</button>
        <span className="rp-detail__crumb-sep">/</span>
        <span className="rp-detail__crumb-current">{repo.name}</span>
      </div>

      {/* Header */}
      <div className="rp-detail__header">
        <div className="rp-detail__header-left">
          <h2 className="rp-detail__repo-name">📁 {repo.name}</h2>
          {repo.description && <p className="rp-detail__repo-desc">{repo.description}</p>}
        </div>
        <div className="rp-detail__header-stats">
          <div className="rp-detail__stat"><span>⊙</span><strong>{repo.commits}</strong><span className="rp-muted">commits</span></div>
          <div className="rp-detail__stat"><span>◎</span><strong>{openIssues}</strong><span className="rp-muted">issues</span></div>
          <div className="rp-detail__stat"><span>🌿</span><strong>main</strong></div>
        </div>
      </div>

      {/* Branch bar */}
      <div className="rp-detail__branch-bar">
        <div className="rp-detail__branch-left">
          <span className="rp-detail__branch-pill">🌿 main</span>
          <span className="rp-muted" style={{ fontSize: '0.8rem' }}>
            {commits.length > 0
              ? `${commits.length} commit${commits.length !== 1 ? 's' : ''} · ${commits[0]?.message?.slice(0, 45) ?? ''}…`
              : 'No commits yet'}
          </span>
        </div>
        <span className="rp-detail__lang-pill" style={{ '--lang-color': repo.language?.color ?? '#818cf8' }}>
          <span className="rp-detail__lang-dot" />{repo.language?.label ?? 'Code'}
        </span>
      </div>

      {/* Tabs */}
      <div className="rp-tabs">
        {TABS.map((tab) => (
          <button key={tab.id} type="button"
            className={`rp-tab${activeTab === tab.id ? ' rp-tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
            {tab.id === 'issues'  && openIssues > 0  && <span className="rp-tab__badge">{openIssues}</span>}
            {tab.id === 'commits' && commits.length > 0 && <span className="rp-tab__badge">{commits.length}</span>}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="rp-tab-content">
        {activeTab === 'files'     && <FilesTab     repo={repo} activeFile={activeFile} onSelect={setActiveFile} />}
        {activeTab === 'issues'    && <IssuesTab    track={track} />}
        {activeTab === 'commits'   && <CommitsTab   commits={commits} />}
        {activeTab === 'ai-review' && <AiReviewTab  track={track} />}
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function RepositoryPage({ session }) {
  const profile = getStorageJson(getInternProfileKey(session.userId), null)
  const [repo, setRepo]                   = useState(() => getRepoState(session.userId))
  const [view, setView]                   = useState('list')
  const [selectedRepo, setSelectedRepo]   = useState(null)

  const hasGeneratedPlan = Boolean(profile?.generatedPlan)

  useEffect(() => {
    async function hydrate() {
      const ensured = await ensureRepoForCareerTrack(session.userId)
      setRepo(ensured)
    }
    hydrate()
  }, [session.userId])

  const track = repo?.track ?? profile?.primaryTrack ?? 'Backend Engineering'
  const repos = useMemo(() => buildRepoList(profile, repo), [profile, repo])

  function handleEnterRepo(repoItem) {
    setSelectedRepo(repoItem)
    setView('detail')
  }

  if (!hasGeneratedPlan) {
    return <Navigate to="/intern/training-plan" replace />
  }

  return (
    <main className="page-shell">
      {view === 'list' && (
        <div className="rp-list-view">
          <div className="rp-list-view__header">
            <div>
              <p className="tp-eyebrow">Workspace · Repositories</p>
              <h1 className="rp-list-view__title">Your Repositories</h1>
              <p className="rp-list-view__sub">
                {profile?.learningPreference === 'daily'
                  ? '10 daily challenge repositories — one per day across your 2-week plan.'
                  : '2 weekly project repositories — one per week of your training plan.'}
              </p>
            </div>
            <div className="rp-list-view__aside">
              <span className="rp-list-view__track-pill">📌 {track}</span>
              <span className="rp-muted" style={{ fontSize: '0.78rem' }}>
                {repos.length} repositor{repos.length !== 1 ? 'ies' : 'y'}
              </span>
            </div>
          </div>

          <div className="rp-repo-list">
            {repos.map((r) => (
              <RepoCard key={r.id} repo={r} onEnter={handleEnterRepo} />
            ))}
          </div>
        </div>
      )}

      {view === 'detail' && selectedRepo && (
        <RepoDetailView
          repo={selectedRepo}
          track={track}
          onBack={() => { setSelectedRepo(null); setView('list') }}
        />
      )}
    </main>
  )
}

export default RepositoryPage
