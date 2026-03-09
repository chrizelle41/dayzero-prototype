import { useState } from 'react'

/* ── Static mock analytics ─────────────────────────────────────
   Mirrors backend/data/analytics.json — in a real build this
   would come from an API call.
──────────────────────────────────────────────────────────────── */
const INTERNS = [
  {
    id: 'u001', name: 'John Doe',    track: 'Backend Engineering',
    tasksCompleted: 8,  projectsCompleted: 1, avgIterations: 1.8,
    readinessScore: 82,
    skills: { 'Backend Dev': 88, 'API Integration': 90, 'Database': 80, 'CI/CD': 65, 'Error Handling': 85 },
    strengths:    ['Strong API development skills', 'Good debugging ability', 'Uses BillingDBConnector correctly'],
    improvements: ['CI/CD pipeline configuration', 'More unit test coverage'],
    cvFile: 'john_doe_cv.pdf',
  },
  {
    id: 'u002', name: 'Maria Santos', track: 'Backend Engineering',
    tasksCompleted: 5,  projectsCompleted: 0, avgIterations: 2.2,
    readinessScore: 68,
    skills: { 'Backend Dev': 75, 'API Integration': 70, 'Database': 85, 'CI/CD': 50, 'Error Handling': 78 },
    strengths:    ['Database setup and configuration', 'Willing to iterate on feedback'],
    improvements: ['API integration patterns', 'CI/CD basics'],
    cvFile: 'maria_santos_cv.pdf',
  },
  {
    id: 'u003', name: 'Alex Rivera',  track: 'Backend Engineering',
    tasksCompleted: 10, projectsCompleted: 2, avgIterations: 1.2,
    readinessScore: 91,
    skills: { 'Backend Dev': 92, 'API Integration': 95, 'Database': 88, 'CI/CD': 82, 'Error Handling': 90 },
    strengths:    ['Excellent API development', 'Quick to adopt team patterns', 'Strong error handling'],
    improvements: ['Minor: increase test coverage'],
    cvFile: 'alex_rivera_cv.pdf',
  },
  {
    id: 'u004', name: 'Sam Chen',     track: 'Backend Engineering',
    tasksCompleted: 4,  projectsCompleted: 0, avgIterations: 2.8,
    readinessScore: 58,
    skills: { 'Backend Dev': 65, 'API Integration': 60, 'Database': 70, 'CI/CD': 45, 'Error Handling': 62 },
    strengths:    ['Completes tasks with hints', 'Good attitude'],
    improvements: ['BillingDBConnector usage', 'Error handling', 'CI/CD'],
    cvFile: 'sam_chen_cv.pdf',
  },
  {
    id: 'u005', name: 'Jordan Lee',   track: 'Backend Engineering',
    tasksCompleted: 7,  projectsCompleted: 1, avgIterations: 2.0,
    readinessScore: 78,
    skills: { 'Backend Dev': 82, 'API Integration': 85, 'Database': 78, 'CI/CD': 70, 'Error Handling': 80 },
    strengths:    ['Solid backend fundamentals', 'Good at following docs'],
    improvements: ['Faster first-time PR approval rate'],
    cvFile: 'jordan_lee_cv.pdf',
  },
]

function getRec(score) {
  if (score >= 80) return { label: 'Recommend Hire', cls: 'ad-rec--hire'   }
  if (score >= 65) return { label: 'Needs Review',   cls: 'ad-rec--review' }
  return               { label: 'Developing',        cls: 'ad-rec--dev'    }
}

function ScoreRing({ score }) {
  const r = 22, circ = 2 * Math.PI * r
  const fill = (score / 100) * circ
  const color = score >= 80 ? '#4ade80' : score >= 65 ? '#fbbf24' : '#f87171'
  return (
    <svg className="ad-ring" viewBox="0 0 52 52" width="52" height="52">
      <circle cx="26" cy="26" r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="5" />
      <circle cx="26" cy="26" r={r} fill="none" stroke={color} strokeWidth="5"
        strokeDasharray={`${fill} ${circ}`} strokeLinecap="round"
        transform="rotate(-90 26 26)" />
      <text x="26" y="30" textAnchor="middle" fontSize="11" fontWeight="700" fill={color}>{score}</text>
    </svg>
  )
}

function SkillBar({ label, value }) {
  const color = value >= 80 ? '#4ade80' : value >= 65 ? '#fbbf24' : '#f87171'
  return (
    <div className="ad-skill-row">
      <span className="ad-skill-row__label">{label}</span>
      <div className="ad-skill-row__track">
        <div className="ad-skill-row__fill" style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="ad-skill-row__pct">{value}</span>
    </div>
  )
}

function AdminDashboardPage({ session }) {
  const [expanded, setExpanded] = useState(null)

  const avgReadiness = Math.round(INTERNS.reduce((s, i) => s + i.readinessScore, 0) / INTERNS.length)
  const hireCount    = INTERNS.filter(i => i.readinessScore >= 80).length
  const reviewCount  = INTERNS.filter(i => i.readinessScore >= 65 && i.readinessScore < 80).length

  return (
    <main className="page-shell ad-page">

      {/* ── Page header ──────────────────────────────────── */}
      <div className="ad-header">
        <div>
          <h1 className="ad-header__title">Manager Dashboard</h1>
          <p className="ad-header__desc">
            Intern performance review &mdash; {session?.name ?? 'Manager'} &bull; Billing Team
          </p>
        </div>
        <span className="ad-header__badge">DayZero Sprint Review</span>
      </div>

      {/* ── Summary strip ────────────────────────────────── */}
      <div className="ad-strip">
        <div className="ad-strip__stat">
          <span className="ad-strip__val">{INTERNS.length}</span>
          <span className="ad-strip__lbl">Total Interns</span>
        </div>
        <div className="ad-strip__divider" />
        <div className="ad-strip__stat">
          <span className="ad-strip__val ad-strip__val--blue">{avgReadiness}%</span>
          <span className="ad-strip__lbl">Avg Readiness</span>
        </div>
        <div className="ad-strip__divider" />
        <div className="ad-strip__stat">
          <span className="ad-strip__val ad-strip__val--green">{hireCount}</span>
          <span className="ad-strip__lbl">Recommend Hire</span>
        </div>
        <div className="ad-strip__divider" />
        <div className="ad-strip__stat">
          <span className="ad-strip__val ad-strip__val--amber">{reviewCount}</span>
          <span className="ad-strip__lbl">Needs Review</span>
        </div>
        <div className="ad-strip__divider" />
        <div className="ad-strip__stat">
          <span className="ad-strip__val ad-strip__val--red">{INTERNS.length - hireCount - reviewCount}</span>
          <span className="ad-strip__lbl">Developing</span>
        </div>
      </div>

      {/* ── Intern table ─────────────────────────────────── */}
      <div className="ad-table-wrap">

        {/* Table header row */}
        <div className="ad-thead">
          <span className="ad-th ad-th--intern">Intern</span>
          <span className="ad-th">Readiness</span>
          <span className="ad-th">Tasks Done</span>
          <span className="ad-th">Projects</span>
          <span className="ad-th">Avg Iterations</span>
          <span className="ad-th">Recommendation</span>
          <span className="ad-th ad-th--right">Actions</span>
        </div>

        {/* Rows */}
        {INTERNS.map((intern) => {
          const rec  = getRec(intern.readinessScore)
          const open = expanded === intern.id
          return (
            <div key={intern.id} className={`ad-row-wrap${open ? ' ad-row-wrap--open' : ''}`}>

              {/* Main row */}
              <div className="ad-row" onClick={() => setExpanded(open ? null : intern.id)}>

                {/* Intern name + track */}
                <div className="ad-cell ad-cell--intern">
                  <div className="ad-avatar">{intern.name.split(' ').map(n=>n[0]).join('')}</div>
                  <div className="ad-intern-info">
                    <span className="ad-intern-info__name">{intern.name}</span>
                    <span className="ad-intern-info__track">{intern.track}</span>
                  </div>
                </div>

                {/* Score ring */}
                <div className="ad-cell ad-cell--center">
                  <ScoreRing score={intern.readinessScore} />
                </div>

                {/* Tasks */}
                <div className="ad-cell ad-cell--center">
                  <span className="ad-metric">{intern.tasksCompleted}</span>
                  <span className="ad-metric__sub">/ 10</span>
                </div>

                {/* Projects */}
                <div className="ad-cell ad-cell--center">
                  <span className="ad-metric">{intern.projectsCompleted}</span>
                </div>

                {/* Avg iterations */}
                <div className="ad-cell ad-cell--center">
                  <span className="ad-metric">{intern.avgIterations.toFixed(1)}</span>
                  <span className="ad-metric__sub">avg</span>
                </div>

                {/* Recommendation */}
                <div className="ad-cell ad-cell--center">
                  <span className={`ad-rec ${rec.cls}`}>{rec.label}</span>
                </div>

                {/* Actions */}
                <div className="ad-cell ad-cell--actions" onClick={e => e.stopPropagation()}>
                  <button className="ad-btn ad-btn--cv" disabled title="CV upload is a simulated feature">
                    <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                      <rect x="2" y="1" width="10" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
                      <path d="M4.5 5h5M4.5 7.5h5M4.5 10h3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                    </svg>
                    View CV
                  </button>
                  <button
                    className="ad-btn ad-btn--expand"
                    onClick={() => setExpanded(open ? null : intern.id)}
                    title={open ? 'Collapse' : 'View details'}
                  >
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none"
                      style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                      <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </div>

              </div>

              {/* Expanded detail panel */}
              {open && (
                <div className="ad-detail">

                  <div className="ad-detail__section">
                    <p className="ad-detail__label">Skill Breakdown</p>
                    <div className="ad-detail__skills">
                      {Object.entries(intern.skills).map(([k, v]) => (
                        <SkillBar key={k} label={k} value={v} />
                      ))}
                    </div>
                  </div>

                  <div className="ad-detail__section">
                    <p className="ad-detail__label">Strengths</p>
                    <ul className="ad-detail__list ad-detail__list--green">
                      {intern.strengths.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>

                  <div className="ad-detail__section">
                    <p className="ad-detail__label">Areas to Improve</p>
                    <ul className="ad-detail__list ad-detail__list--amber">
                      {intern.improvements.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>

                  <div className="ad-detail__section ad-detail__section--cv">
                    <p className="ad-detail__label">Curriculum Vitae</p>
                    <div className="ad-cv-card">
                      <div className="ad-cv-card__icon">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                          <rect x="4" y="2" width="16" height="20" rx="2" stroke="#7c92b0" strokeWidth="1.6"/>
                          <path d="M8 7h8M8 11h8M8 15h5" stroke="#7c92b0" strokeWidth="1.4" strokeLinecap="round"/>
                        </svg>
                      </div>
                      <div className="ad-cv-card__info">
                        <span className="ad-cv-card__name">{intern.cvFile}</span>
                        <span className="ad-cv-card__meta">Uploaded via DayZero onboarding &bull; PDF</span>
                      </div>
                      <button className="ad-cv-card__btn" disabled title="CV viewer is a simulated feature">
                        Open CV
                      </button>
                    </div>
                  </div>

                </div>
              )}

            </div>
          )
        })}

      </div>
    </main>
  )
}

export default AdminDashboardPage
