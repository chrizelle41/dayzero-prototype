import { Navigate, useNavigate } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { getInternProfileKey, getStorageJson } from '../../services/storage'
import { getTaskBoard } from '../../services/taskService'

const COLS = [
  { key: 'backlog',     label: 'Backlog',      accent: 'tb-col--gray'   },
  { key: 'this-week',  label: 'This Week',     accent: 'tb-col--blue'   },
  { key: 'in-progress',label: 'In Progress',   accent: 'tb-col--amber'  },
  { key: 'in-review',  label: 'In Review',     accent: 'tb-col--purple' },
]

function InternTasksPage({ session }) {
  const navigate = useNavigate()
  const profile = getStorageJson(getInternProfileKey(session.userId), null)
  const [board, setBoard] = useState(null)

  const interests = profile?.careerInterests ?? []
  const plan      = profile?.generatedPlan

  useEffect(() => {
    async function hydrateBoard() {
      setBoard(await getTaskBoard(session.userId))
    }
    hydrateBoard()
  }, [session.userId])

  const columns = useMemo(() => {
    const base = COLS.reduce((acc, c) => { acc[c.key] = []; return acc }, {})
    if (!board?.items) return base
    return board.items.reduce((acc, item) => {
      acc[item.status] = [...(acc[item.status] ?? []), item]
      return acc
    }, base)
  }, [board])

  const stats = useMemo(() => ({
    total:      board?.items?.length ?? 0,
    inProgress: columns['in-progress']?.length ?? 0,
    inReview:   columns['in-review']?.length ?? 0,
    backlog:    columns['backlog']?.length ?? 0,
  }), [board, columns])

  if (interests.length === 0) return <Navigate to="/intern/career-selection" replace />
  if (!plan)                   return <Navigate to="/intern/training-plan"    replace />

  return (
    <main className="page-shell tb-page">

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="tb-header">
        <div className="tb-header__left">
          <h1 className="tb-header__title">Task Board</h1>
          <p className="tb-header__desc">Track your DayZero sprint across backlog, active work, and review.</p>
        </div>
        <div className="tb-header__stats">
          <div className="tb-stat">
            <span className="tb-stat__val">{stats.total}</span>
            <span className="tb-stat__lbl">Total</span>
          </div>
          <div className="tb-stat tb-stat--amber">
            <span className="tb-stat__val">{stats.inProgress}</span>
            <span className="tb-stat__lbl">Active</span>
          </div>
          <div className="tb-stat tb-stat--purple">
            <span className="tb-stat__val">{stats.inReview}</span>
            <span className="tb-stat__lbl">In Review</span>
          </div>
          <div className="tb-stat tb-stat--gray">
            <span className="tb-stat__val">{stats.backlog}</span>
            <span className="tb-stat__lbl">Backlog</span>
          </div>
        </div>
      </div>

      {/* ── Board ──────────────────────────────────────────── */}
      <div className="tb-board">
        {COLS.map(({ key, label, accent }) => {
          const items = columns[key] ?? []
          return (
            <div key={key} className={`tb-col ${accent}`}>

              {/* Column header */}
              <div className="tb-col__head">
                <div className="tb-col__head-left">
                  <span className="tb-col__dot" />
                  <span className="tb-col__label">{label}</span>
                </div>
                <span className="tb-col__count">{items.length}</span>
              </div>

              {/* Card list */}
              <div className="tb-col__body">
                {items.length === 0 ? (
                  <div className="tb-empty">
                    <span className="tb-empty__line" />
                    <span className="tb-empty__text">None here</span>
                    <span className="tb-empty__line" />
                  </div>
                ) : (
                  items.map((item) => (
                    <article key={item.id} className="tb-card">
                      <div className="tb-card__accent" />
                      <div className="tb-card__body">
                        <p className="tb-card__title">{item.title}</p>
                        <div className="tb-card__foot">
                          <span className="tb-card__week">Week {item.week}</span>
                          {(key === 'in-progress' || key === 'this-week') && (
                            <button
                              className="tb-card__open"
                              onClick={() => navigate('/intern/task-workspace')}
                              title="Open workspace"
                            >
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                <path d="M2 10L10 2M10 2H4M10 2V8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                              Open
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </div>

            </div>
          )
        })}
      </div>

    </main>
  )
}

export default InternTasksPage
