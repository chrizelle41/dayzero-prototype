import { Navigate, useNavigate } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { getInternProfileKey, getStorageJson } from '../../services/storage'
import { getAssignedTasks, getRepoState, getTaskBoard, getWeeklyTaskView } from '../../services/taskService'

const STATUS_META = {
  backlog:       { label: 'Backlog',     cls: 'db-status--gray'   },
  'this-week':   { label: 'This Week',   cls: 'db-status--blue'   },
  'in-progress': { label: 'In Progress', cls: 'db-status--amber'  },
  'in-review':   { label: 'In Review',   cls: 'db-status--purple' },
}

function fmtHash(id) {
  if (!id) return '000000'
  const n = Number.parseInt(String(id).replace('c-', ''), 10)
  return Number.isNaN(n)
    ? String(id).slice(0, 6).toUpperCase()
    : n.toString(36).padStart(6, '0').slice(-6).toUpperCase()
}

function InternDashboardPage({ session }) {
  const navigate = useNavigate()
  const profile  = getStorageJson(getInternProfileKey(session.userId), null)
  const [taskView,       setTaskView]       = useState({ todayTask: null, weekTasks: [] })
  const [dashboardData,  setDashboardData]  = useState({ tasks: [], board: null, repo: null })

  const interests = profile?.careerInterests ?? []
  const plan      = profile?.generatedPlan
  const track     = profile?.generatedPlan?.focusArea ?? 'DayZero'

  useEffect(() => {
    async function hydrate() {
      const [nextView, tasks, board] = await Promise.all([
        getWeeklyTaskView(session.userId, 1),
        getAssignedTasks(session.userId),
        getTaskBoard(session.userId),
      ])
      setTaskView(nextView)
      setDashboardData({ tasks, board, repo: getRepoState(session.userId) })
    }
    hydrate()
  }, [session.userId])

  if (interests.length === 0) return <Navigate to="/intern/career-selection" replace />
  if (!plan)                   return <Navigate to="/intern/training-plan"    replace />

  const { weekTasks } = taskView
  const { tasks, board, repo } = dashboardData

  const boardItems  = useMemo(() => board?.items ?? [], [board])
  const commits     = useMemo(() => repo?.commits ?? [], [repo])
  const prs         = useMemo(() => repo?.pullRequests ?? [], [repo])
  const activeTask  = boardItems.find(i => i.status === 'in-progress') ?? boardItems[0] ?? null
  const inProgress  = boardItems.filter(i => i.status === 'in-progress').length
  const inReview    = boardItems.filter(i => i.status === 'in-review').length

  const today   = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
  const initials = session.name?.trim().split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U'

  return (
    <main className="page-shell db-page">

      {/* ── Greeting ─────────────────────────────────────── */}
      <div className="db-greeting">
        <div className="db-greeting__left">
          <div className="db-avatar">{initials}</div>
          <div className="db-greeting__text">
            <p className="db-greeting__hello">Good morning, <strong>{session.name}</strong></p>
            <p className="db-greeting__sub">{track} &bull; {today}</p>
          </div>
        </div>
        <div className="db-greeting__actions">
          <button className="db-quick-btn" onClick={() => navigate('/intern/task-workspace')}>
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
              <rect x="1" y="1" width="7" height="9" rx="1.2" stroke="currentColor" strokeWidth="1.4"/>
              <path d="M5 13h8M9 9l4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
            Open Workspace
          </button>
          <button className="db-quick-btn" onClick={() => navigate('/intern/tasks')}>
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
              <rect x="1" y="1" width="12" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
              <path d="M4 7h6M4 4.5h6M4 9.5h3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
            View Board
          </button>
        </div>
      </div>

      {/* ── Stats strip ──────────────────────────────────── */}
      <div className="db-stats">
        <div className="db-stat">
          <span className="db-stat__val">{tasks.length}</span>
          <span className="db-stat__lbl">Total Tasks</span>
        </div>
        <div className="db-stat__div" />
        <div className="db-stat">
          <span className="db-stat__val db-stat__val--blue">Week 1</span>
          <span className="db-stat__lbl">{weekTasks.length} scheduled</span>
        </div>
        <div className="db-stat__div" />
        <div className="db-stat">
          <span className="db-stat__val db-stat__val--amber">{inProgress}</span>
          <span className="db-stat__lbl">In Progress</span>
        </div>
        <div className="db-stat__div" />
        <div className="db-stat">
          <span className="db-stat__val db-stat__val--purple">{inReview}</span>
          <span className="db-stat__lbl">In Review</span>
        </div>
        <div className="db-stat__div" />
        <div className="db-stat">
          <span className="db-stat__val db-stat__val--green">{commits.length}</span>
          <span className="db-stat__lbl">Commits</span>
        </div>
        <div className="db-stat__div" />
        <div className="db-stat">
          <span className="db-stat__val">{prs.length}</span>
          <span className="db-stat__lbl">Pull Requests</span>
        </div>
      </div>

      {/* ── Main grid ────────────────────────────────────── */}
      <div className="db-grid">

        {/* Focus card */}
        <div className="db-panel db-panel--focus">
          <p className="db-panel__title">Current Focus</p>
          {activeTask ? (
            <>
              <div className="db-focus-task">
                <span className={`db-status ${STATUS_META[activeTask.status]?.cls ?? ''}`}>
                  {STATUS_META[activeTask.status]?.label ?? activeTask.status}
                </span>
                <p className="db-focus-task__title">{activeTask.title}</p>
                <p className="db-focus-task__week">Week {activeTask.week}</p>
              </div>
              <button className="db-open-btn" onClick={() => navigate('/intern/task-workspace')}>
                Open in Workspace
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M2 10L10 2M10 2H4M10 2V8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </>
          ) : (
            <p className="db-empty">All tasks complete — great work!</p>
          )}
        </div>

        {/* Sprint tasks */}
        <div className="db-panel">
          <p className="db-panel__title">Sprint Tasks</p>
          {boardItems.length ? (
            <div className="db-task-list">
              {boardItems.slice(0, 6).map(item => (
                <div key={item.id} className="db-task-row">
                  <div className="db-task-row__dot" data-status={item.status} />
                  <span className="db-task-row__title">{item.title}</span>
                  <span className={`db-status db-status--sm ${STATUS_META[item.status]?.cls ?? ''}`}>
                    {STATUS_META[item.status]?.label ?? item.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="db-empty">No tasks loaded yet.</p>
          )}
        </div>

        {/* Recent commits */}
        <div className="db-panel">
          <p className="db-panel__title">Recent Commits</p>
          {commits.length ? (
            <div className="db-commit-list">
              {commits.slice(0, 5).map(commit => (
                <div key={commit.id} className="db-commit-row">
                  <div className="db-commit-row__left">
                    <span className="db-commit-hash">{fmtHash(commit.id)}</span>
                    <div>
                      <p className="db-commit-msg">{commit.message}</p>
                      <p className="db-commit-file">{commit.changedFile ?? 'Updated files'}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="db-empty">No commits yet. Start coding in the workspace.</p>
          )}
        </div>

      </div>
    </main>
  )
}

export default InternDashboardPage
