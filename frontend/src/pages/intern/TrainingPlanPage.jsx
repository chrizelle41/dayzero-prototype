import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { getInternProfileKey, getStorageJson } from '../../services/storage'
import { ensureRepoForCareerTrack } from '../../services/taskService'
import { buildTrainingPlan, loadTrainingTemplates, savePlanToProfile } from '../../services/trainingService'

// Maps wizard track IDs → template focusArea strings used by trainingService
const TRACK_TO_FOCUS = {
  'software-engineering': 'Backend Engineering',
  'devops-cloud':         'DevOps / CI/CD',
  'ai-data':              'Data Engineering',
}

// ─── Metadata maps ────────────────────────────────────────────────────────────

const TRACK_META = {
  'software-engineering': { label: 'Software Engineering', icon: '⚡', color: '#818cf8' },
  'devops-cloud':         { label: 'DevOps & Cloud',        icon: '☁️', color: '#22d3ee' },
  'ai-data':              { label: 'AI & Data Engineering', icon: '🧠', color: '#fb923c' },
}

const LEARN_META = {
  daily:  { label: 'Daily Sprints', icon: '📅', color: '#34d399' },
  weekly: { label: 'Weekly Build',  icon: '🗓️', color: '#a78bfa' },
}

const START_META = {
  'base-application': { label: 'Base Application', icon: '🔧', color: '#fbbf24' },
  scratch:            { label: 'Empty Repository',  icon: '🚀', color: '#22d3ee' },
}

// ─── Preference chip ──────────────────────────────────────────────────────────

function PrefChip({ icon, label, color }) {
  return (
    <span className="tp-chip" style={{ '--chip-color': color }}>
      <span className="tp-chip__icon">{icon}</span>
      {label}
    </span>
  )
}

// ─── Week card ────────────────────────────────────────────────────────────────

function WeekCard({ weekNum, subtitle, accent, accentEnd, tasks, dayOffset = 0 }) {
  return (
    <div className="tp-week" style={{ '--wk-accent': accent, '--wk-accent-end': accentEnd }}>
      <div className="tp-week__head">
        <div className="tp-week__badge">WEEK {weekNum}</div>
        <h3 className="tp-week__title">{subtitle}</h3>
        <span className="tp-week__days">{tasks.length} days</span>
      </div>
      <ol className="tp-week__list">
        {tasks.map((task, i) => (
          <li key={i} className="tp-week__item">
            <div className="tp-week__day">Day {dayOffset + i + 1}</div>
            <div className="tp-week__task">{task}</div>
            <div className="tp-week__dot" />
          </li>
        ))}
      </ol>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function TrainingPlanPage({ session }) {
  const navigate = useNavigate()
  const profileKey = getInternProfileKey(session.userId)
  const [profile, setProfile] = useState(() => getStorageJson(profileKey, null))
  const [error, setError] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  useEffect(() => {
    setProfile(getStorageJson(profileKey, null))
  }, [profileKey])

  const interests  = profile?.careerInterests    ?? []
  const learnPref  = profile?.learningPreference ?? null
  const startPoint = profile?.startingPoint      ?? null

  if (!profile || interests.length === 0) {
    return <Navigate to="/intern/career-selection" replace />
  }

  const learnInfo    = learnPref  ? LEARN_META[learnPref]  : null
  const startInfo    = startPoint ? START_META[startPoint] : null
  const primaryTrack = interests[0] ? (TRACK_META[interests[0]] ?? null) : null

  const handleGeneratePlan = async () => {
    try {
      setError('')
      setIsGenerating(true)
      const templates     = await loadTrainingTemplates()
      // Map wizard track IDs to the focusArea strings used by the templates
      const mappedInterests = interests.map((id) => TRACK_TO_FOCUS[id] ?? id)
      const generatedPlan = buildTrainingPlan(templates, mappedInterests)
      const updatedProfile = savePlanToProfile(session.userId, generatedPlan)
      await ensureRepoForCareerTrack(session.userId)
      setProfile(updatedProfile)
    } catch {
      setError('Unable to generate training plan. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const plan = profile.generatedPlan

  return (
    <main className="page-shell">

      {/* ── Hero header ── */}
      <div className="tp-hero">
        <div className="tp-hero__left">
          <p className="tp-eyebrow">Personal Training Plan</p>
          <h1 className="tp-hero__title">2-Week Training Plan</h1>
          {primaryTrack && (
            <p className="tp-hero__track" style={{ color: primaryTrack.color }}>
              {primaryTrack.icon}&nbsp;{primaryTrack.label}
            </p>
          )}
        </div>
        <div className="tp-hero__right">
          <div className="tp-chips-row">
            {interests.map((id) => {
              const m = TRACK_META[id] ?? { label: id, icon: '🎯', color: '#818cf8' }
              return <PrefChip key={id} icon={m.icon} label={m.label} color={m.color} />
            })}
            {learnInfo && <PrefChip icon={learnInfo.icon} label={learnInfo.label} color={learnInfo.color} />}
            {startInfo && <PrefChip icon={startInfo.icon} label={startInfo.label} color={startInfo.color} />}
          </div>
          <Link to="/intern/career-selection" className="tp-reconfig-link">
            ← Reconfigure
          </Link>
        </div>
      </div>

      {/* ── Divider ── */}
      <div className="tp-divider" />

      {/* ── Plan content ── */}
      {!plan ? (

        /* Empty / generate state */
        <div className="tp-empty">
          <div className="tp-empty__glow" />
          <div className="tp-empty__inner">
            <div className="tp-empty__icon">📅</div>
            <h2 className="tp-empty__title">Generate your 2-Week Training Plan</h2>
            <p className="tp-empty__desc">
              10 structured days across 2 weeks — each task is personalised to your career track,
              learning style, and starting point.
            </p>

            <div className="tp-empty__preview">
              <div className="tp-empty__week tp-empty__week--1">
                <span>Week 1</span>
                <span className="tp-empty__week-sub">Foundation</span>
              </div>
              <div className="tp-empty__connector" />
              <div className="tp-empty__week tp-empty__week--2">
                <span>Week 2</span>
                <span className="tp-empty__week-sub">Application</span>
              </div>
            </div>

            <button
              type="button"
              className="tp-generate-btn"
              onClick={handleGeneratePlan}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <>
                  <span className="tp-spinner" />
                  Building your plan…
                </>
              ) : (
                <>
                  Generate 2-Week Plan
                  <span className="tp-btn-arrow">→</span>
                </>
              )}
            </button>

            {error && <p className="tp-error">{error}</p>}
          </div>
        </div>

      ) : (

        /* Generated plan */
        <>
          {/* Plan meta bar */}
          <div className="tp-meta-bar">
            <div className="tp-meta-bar__left">
              <span className="tp-meta-bar__label">📋 2-Week Training Plan</span>
              <span className="tp-meta-bar__track" style={{ color: primaryTrack?.color ?? '#818cf8' }}>
                {primaryTrack?.icon} {primaryTrack?.label ?? plan.primaryTrack}
              </span>
            </div>
            <p className="tp-meta-bar__date">
              Generated {new Date(plan.generatedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>

          {/* Week progress bar */}
          <div className="tp-progress-bar">
            <div className="tp-progress-bar__seg tp-progress-bar__seg--1">
              <span className="tp-progress-bar__lbl">Week 1 · Days 1–5</span>
            </div>
            <div className="tp-progress-bar__seg tp-progress-bar__seg--2">
              <span className="tp-progress-bar__lbl">Week 2 · Days 6–10</span>
            </div>
          </div>

          {/* Week cards */}
          <div className="tp-weeks-grid">
            <WeekCard
              weekNum={1}
              subtitle="Foundation"
              accent="#818cf8"
              accentEnd="#c084fc"
              tasks={plan.week1}
              dayOffset={0}
            />
            <WeekCard
              weekNum={2}
              subtitle="Application"
              accent="#fb923c"
              accentEnd="#f472b6"
              tasks={plan.week2}
              dayOffset={5}
            />
          </div>

          {/* Actions */}
          <div className="tp-actions">
            <button
              type="button"
              className="tp-regen-btn"
              onClick={handleGeneratePlan}
              disabled={isGenerating}
            >
              {isGenerating ? 'Regenerating…' : '↺ Regenerate Plan'}
            </button>
            <button
              type="button"
              className="tp-continue-btn"
              onClick={() => navigate('/intern/dashboard')}
            >
              Continue to Dashboard
              <span className="tp-btn-arrow">→</span>
            </button>
          </div>
        </>

      )}
    </main>
  )
}

export default TrainingPlanPage
