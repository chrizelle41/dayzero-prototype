import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { getInternProfileKey, getStorageJson, setStorageJson } from '../../services/storage'

// ─── Step 1 ── Career tracks ──────────────────────────────────────────────────

const TRACKS = [
  {
    id: 'software-engineering',
    title: 'Software Engineering',
    icon: '⚡',
    color: '#818cf8',
    glow: 'rgba(99,102,241,0.45)',
    borderGlow: 'rgba(129,140,248,0.6)',
    gradientStart: '#1e1b4b',
    gradientEnd: '#12101f',
    description: 'Design and build scalable APIs, resilient backends, and modern frontends that power millions of users worldwide.',
    tags: ['React', 'Node.js', 'Java', 'System Design'],
  },
  {
    id: 'devops-cloud',
    title: 'DevOps & Cloud',
    icon: '☁️',
    color: '#22d3ee',
    glow: 'rgba(6,182,212,0.45)',
    borderGlow: 'rgba(34,211,238,0.6)',
    gradientStart: '#0c2233',
    gradientEnd: '#0a1520',
    description: 'Automate pipelines, orchestrate containers, and architect resilient cloud infrastructure at enterprise scale.',
    tags: ['AWS', 'Kubernetes', 'CI/CD', 'Terraform'],
  },
  {
    id: 'ai-data',
    title: 'AI & Data Engineering',
    icon: '🧠',
    color: '#fb923c',
    glow: 'rgba(249,115,22,0.45)',
    borderGlow: 'rgba(251,146,60,0.6)',
    gradientStart: '#1a0927',
    gradientEnd: '#140819',
    description: 'Harness machine learning models and intelligent data pipelines to surface meaningful insights at scale.',
    tags: ['Python', 'TensorFlow', 'SQL', 'Spark'],
  },
]

// ─── Step 2 ── Learning preference options ────────────────────────────────────

const LEARN_OPTIONS = [
  {
    id: 'daily',
    title: 'Daily Sprints',
    icon: '📅',
    color: '#34d399',
    glow: 'rgba(52,211,153,0.4)',
    borderGlow: 'rgba(52,211,153,0.55)',
    gradientStart: '#0d2620',
    gradientEnd: '#060f0a',
    badge: 'Independent',
    description: 'Receive a brand-new project or task every single day. Each challenge stands completely alone — focus, complete, and move on fresh to something new.',
    bullets: ['New self-contained challenge every day', 'Diverse exposure across concepts', 'Great for breadth-first learning'],
  },
  {
    id: 'weekly',
    title: 'Weekly Build',
    icon: '🗓️',
    color: '#a78bfa',
    glow: 'rgba(167,139,250,0.4)',
    borderGlow: 'rgba(167,139,250,0.55)',
    gradientStart: '#1e1040',
    gradientEnd: '#0f0820',
    badge: 'Progressive',
    description: 'Build a complete project over 5 days. Each day\'s 1–3 tasks connect directly to the previous, culminating in a fully functional deliverable by Friday.',
    bullets: ['1–3 dependent tasks per day', 'Progressive, compounding work', 'Ship a real project every week'],
  },
]

// ─── Step 3 ── Starting point options ────────────────────────────────────────

const START_OPTIONS = [
  {
    id: 'base-application',
    title: 'Base Application',
    icon: '🔧',
    color: '#fbbf24',
    glow: 'rgba(251,191,36,0.4)',
    borderGlow: 'rgba(251,191,36,0.55)',
    gradientStart: '#1f1505',
    gradientEnd: '#100c03',
    badge: 'Guided',
    description: 'Jump into a pre-built codebase loaded with intentional bugs, TODO markers, and FIX annotations. Diagnose real issues in a structured environment.',
    bullets: ['Pre-existing codebase provided', 'Intentional bugs & TODO/FIX comments', 'Mirrors real on-the-job debugging'],
  },
  {
    id: 'scratch',
    title: 'Empty Repository',
    icon: '🚀',
    color: '#22d3ee',
    glow: 'rgba(34,211,238,0.4)',
    borderGlow: 'rgba(34,211,238,0.55)',
    gradientStart: '#0a1e26',
    gradientEnd: '#060d12',
    badge: 'Open-ended',
    description: 'Start with a completely blank slate. You architect, design, and build everything from the ground up — total creative freedom, maximum ownership.',
    bullets: ['You design the architecture', 'Blank canvas, zero constraints', 'Maximum creative ownership'],
  },
]

// ─── Step metadata ────────────────────────────────────────────────────────────

const STEPS = [
  { num: 1, label: 'Career Path' },
  { num: 2, label: 'Learning Style' },
  { num: 3, label: 'Start Point' },
]

// ─── Loading status messages ──────────────────────────────────────────────────

const LOADING_STEPS = [
  'Analyzing your preferences…',
  'Matching you with learning paths…',
  'Curating resources and challenges…',
  'Building your personal roadmap…',
  'Finalizing your DayZero journey…',
]

// ─── Phase constants ──────────────────────────────────────────────────────────

const PHASE = { WIZARD: 'wizard', LOADING: 'loading', WELCOME: 'welcome' }

// ─── Animated text helper ─────────────────────────────────────────────────────

function AnimatedText({ text, baseDelay = 0, charClass = '' }) {
  return (
    <>
      {text.split('').map((char, i) => (
        <span
          key={i}
          className={`cs-char ${charClass}`}
          style={{ animationDelay: `${baseDelay + i * 0.038}s` }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </>
  )
}

// ─── Floating dots background ─────────────────────────────────────────────────

const DOTS = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  size: 2 + ((i * 7) % 5),
  left: (i * 137.5) % 100,
  top: (i * 97.3) % 100,
  delay: (i * 0.41) % 6,
  duration: 4 + ((i * 1.3) % 6),
  opacity: 0.07 + ((i * 0.031) % 0.15),
}))

function FloatingDots() {
  return (
    <div className="cs-dots-layer" aria-hidden="true">
      {DOTS.map((d) => (
        <span
          key={d.id}
          className="cs-dot"
          style={{
            width: d.size,
            height: d.size,
            left: `${d.left}%`,
            top: `${d.top}%`,
            opacity: d.opacity,
            animationDuration: `${d.duration}s`,
            animationDelay: `${d.delay}s`,
          }}
        />
      ))}
    </div>
  )
}

// ─── Step progress indicator ──────────────────────────────────────────────────

function StepIndicator({ currentStep }) {
  return (
    <div className="cs-step-indicator cs-fade-down" style={{ animationDelay: '0.15s' }}>
      {STEPS.map((s, idx) => {
        const isDone = s.num < currentStep
        const isActive = s.num === currentStep
        return (
          <div key={s.num} className="cs-step-item">
            {idx > 0 && (
              <div className={`cs-step-line ${isDone || isActive ? 'cs-step-line--done' : ''}`} />
            )}
            <div className={`cs-step-dot ${isDone ? 'cs-step-dot--done' : ''} ${isActive ? 'cs-step-dot--active' : ''}`}>
              {isDone ? (
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <span>{s.num}</span>
              )}
            </div>
            <span className={`cs-step-label ${isActive ? 'cs-step-label--active' : ''}`}>{s.label}</span>
          </div>
        )
      })}
    </div>
  )
}

// ─── Reusable check-badge ─────────────────────────────────────────────────────

function CheckBadge() {
  return (
    <div className="cs-card-badge">
      <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
        <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

// ─── Step 1 panel ─────────────────────────────────────────────────────────────

function Step1Panel({ selected, onToggle }) {
  return (
    <>
      <header className="cs-hero">
        <div className="cs-eyebrow">Step 1 of 3 · Onboarding Setup</div>
        <h1 className="cs-headline">
          Choose Your&nbsp;<span className="cs-headline-accent">Career Path</span>
        </h1>
        <p className="cs-subtext">
          Pick up to 3 tracks — your plan, tasks, and resources will be tailored around your choices.
        </p>
      </header>

      <div className="cs-card-row">
        {TRACKS.map((track, idx) => {
          const isActive = selected.includes(track.id)
          return (
            <button
              key={track.id}
              type="button"
              className={`cs-card cs-slide-up ${isActive ? 'cs-card--active' : ''}`}
              onClick={() => onToggle(track.id)}
              style={{
                '--card-color': track.color,
                '--card-glow': track.glow,
                '--card-border': track.borderGlow,
                '--card-g1': track.gradientStart,
                '--card-g2': track.gradientEnd,
                animationDelay: `${0.08 + idx * 0.1}s`,
              }}
            >
              {isActive && <CheckBadge />}
              <div className="cs-card-glow" aria-hidden="true" />
              <div className={`cs-card-icon ${isActive ? 'cs-card-icon--bounce' : ''}`}>{track.icon}</div>
              <h2 className="cs-card-title">{track.title}</h2>
              <p className="cs-card-desc">{track.description}</p>
              <div className="cs-card-tags">
                {track.tags.map((tag) => <span key={tag} className="cs-tag">{tag}</span>)}
              </div>
            </button>
          )
        })}
      </div>
    </>
  )
}

// ─── Step 2 panel ─────────────────────────────────────────────────────────────

function Step2Panel({ selected, onSelect }) {
  return (
    <>
      <header className="cs-hero">
        <div className="cs-eyebrow">Step 2 of 3 · Learning Style</div>
        <h1 className="cs-headline">
          How Do You Prefer to&nbsp;<span className="cs-headline-accent">Learn?</span>
        </h1>
        <p className="cs-subtext">
          Your training cadence shapes everything — pick the rhythm that matches how you work best.
        </p>
      </header>

      <div className="cs-dcard-row">
        {LEARN_OPTIONS.map((opt, idx) => {
          const isActive = selected === opt.id
          return (
            <button
              key={opt.id}
              type="button"
              className={`cs-dcard cs-slide-up ${isActive ? 'cs-dcard--active' : ''}`}
              onClick={() => onSelect(opt.id)}
              style={{
                '--card-color': opt.color,
                '--card-glow': opt.glow,
                '--card-border': opt.borderGlow,
                '--card-g1': opt.gradientStart,
                '--card-g2': opt.gradientEnd,
                animationDelay: `${0.08 + idx * 0.12}s`,
              }}
            >
              {isActive && <CheckBadge />}
              <div className="cs-card-glow" aria-hidden="true" />

              <div className="cs-dcard-top">
                <div className={`cs-dcard-icon ${isActive ? 'cs-card-icon--bounce' : ''}`}>{opt.icon}</div>
                <span className="cs-dcard-badge" style={{ '--badge-color': opt.color }}>{opt.badge}</span>
              </div>

              <h2 className="cs-dcard-title">{opt.title}</h2>
              <p className="cs-dcard-desc">{opt.description}</p>

              <ul className="cs-dcard-bullets">
                {opt.bullets.map((b) => (
                  <li key={b}>
                    <span className="cs-bullet-dot" style={{ background: opt.color }} />
                    {b}
                  </li>
                ))}
              </ul>
            </button>
          )
        })}
      </div>
    </>
  )
}

// ─── Step 3 panel ─────────────────────────────────────────────────────────────

function Step3Panel({ selected, onSelect }) {
  return (
    <>
      <header className="cs-hero">
        <div className="cs-eyebrow">Step 3 of 3 · Starting Point</div>
        <h1 className="cs-headline">
          Where Should&nbsp;<span className="cs-headline-accent">We Start?</span>
        </h1>
        <p className="cs-subtext">
          Choose how your workspace is initialized — guided with existing code, or a blank slate to own from line one.
        </p>
      </header>

      <div className="cs-dcard-row">
        {START_OPTIONS.map((opt, idx) => {
          const isActive = selected === opt.id
          return (
            <button
              key={opt.id}
              type="button"
              className={`cs-dcard cs-slide-up ${isActive ? 'cs-dcard--active' : ''}`}
              onClick={() => onSelect(opt.id)}
              style={{
                '--card-color': opt.color,
                '--card-glow': opt.glow,
                '--card-border': opt.borderGlow,
                '--card-g1': opt.gradientStart,
                '--card-g2': opt.gradientEnd,
                animationDelay: `${0.08 + idx * 0.12}s`,
              }}
            >
              {isActive && <CheckBadge />}
              <div className="cs-card-glow" aria-hidden="true" />

              <div className="cs-dcard-top">
                <div className={`cs-dcard-icon ${isActive ? 'cs-card-icon--bounce' : ''}`}>{opt.icon}</div>
                <span className="cs-dcard-badge" style={{ '--badge-color': opt.color }}>{opt.badge}</span>
              </div>

              <h2 className="cs-dcard-title">{opt.title}</h2>
              <p className="cs-dcard-desc">{opt.description}</p>

              <ul className="cs-dcard-bullets">
                {opt.bullets.map((b) => (
                  <li key={b}>
                    <span className="cs-bullet-dot" style={{ background: opt.color }} />
                    {b}
                  </li>
                ))}
              </ul>
            </button>
          )
        })}
      </div>
    </>
  )
}

// ─── Wizard shell (steps 1-3) ─────────────────────────────────────────────────

function WizardView({ step, slideDir, tracks, learnPref, startPoint, onToggleTrack, onSelectLearn, onSelectStart, onNext, onBack }) {
  const canNext =
    step === 1 ? tracks.length > 0 :
    step === 2 ? learnPref !== null :
    startPoint !== null

  const nextLabel = step === 3 ? 'Finish Setup' : 'Continue'

  const hint =
    step === 1
      ? tracks.length === 0 ? 'Select at least one career track' : tracks.length === 1 ? '1 track selected' : `${tracks.length} tracks selected`
      : step === 2
      ? learnPref === null ? 'Choose your learning cadence' : `Selected: ${LEARN_OPTIONS.find(o => o.id === learnPref)?.title}`
      : startPoint === null ? 'Choose your starting point' : `Selected: ${START_OPTIONS.find(o => o.id === startPoint)?.title}`

  return (
    <div className="cs-root cs-root--wizard">
      <FloatingDots />

      {/* Brand */}
      <div className="cs-brand cs-fade-down" style={{ animationDelay: '0.05s' }}>
        <span className="cs-brand-dot" />
        <span className="cs-brand-label">Amdocs · DayZero</span>
      </div>

      {/* Step indicator */}
      <StepIndicator currentStep={step} />

      {/* Sliding step content */}
      <div
        key={step}
        className={`cs-step-panel ${slideDir === 'back' ? 'cs-step-from-left' : 'cs-step-from-right'}`}
      >
        {step === 1 && <Step1Panel selected={tracks} onToggle={onToggleTrack} />}
        {step === 2 && <Step2Panel selected={learnPref} onSelect={onSelectLearn} />}
        {step === 3 && <Step3Panel selected={startPoint} onSelect={onSelectStart} />}
      </div>

      {/* Navigation controls */}
      <div className="cs-nav-row cs-fade-up" style={{ animationDelay: '0.35s' }}>
        {step > 1 ? (
          <button type="button" className="cs-back-btn" onClick={onBack}>
            <span className="cs-arrow-rev">←</span> Back
          </button>
        ) : (
          <span />
        )}

        <div className="cs-nav-right">
          <p className="cs-cta-hint">{hint}</p>
          <button
            type="button"
            className="cs-cta-btn"
            disabled={!canNext}
            onClick={onNext}
          >
            {nextLabel}
            <span className="cs-arrow">→</span>
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Loading phase ────────────────────────────────────────────────────────────

function LoadingView({ onDone }) {
  const [progress, setProgress] = useState(0)
  const [stepIdx, setStepIdx] = useState(0)
  const doneRef = useRef(false)

  useEffect(() => {
    const ticker = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) { clearInterval(ticker); return 100 }
        const inc = p < 30 ? 1.8 : p < 75 ? 0.85 : 1.5
        return Math.min(p + inc, 100)
      })
    }, 35)

    const stepper = setInterval(() => {
      setStepIdx((s) => (s < LOADING_STEPS.length - 1 ? s + 1 : s))
    }, 760)

    return () => { clearInterval(ticker); clearInterval(stepper) }
  }, [])

  useEffect(() => {
    if (progress >= 100 && !doneRef.current) {
      doneRef.current = true
      setTimeout(onDone, 550)
    }
  }, [progress, onDone])

  const circ = 2 * Math.PI * 28
  const offset = circ - (circ * progress) / 100

  return (
    <div className="cs-root cs-root--center">
      <FloatingDots />

      <div className="cs-loading-box cs-fade-up">
        <div className="cs-ring-wrap">
          <svg className="cs-ring-svg" viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="28" stroke="rgba(255,255,255,0.07)" strokeWidth="4" />
            <circle
              cx="32" cy="32" r="28"
              stroke="url(#ringGrad)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={offset}
              style={{ transition: 'stroke-dashoffset 0.28s ease', transform: 'rotate(-90deg)', transformOrigin: 'center' }}
            />
            <defs>
              <linearGradient id="ringGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#818cf8" />
                <stop offset="100%" stopColor="#fb923c" />
              </linearGradient>
            </defs>
          </svg>
          <span className="cs-ring-pct">{Math.round(progress)}<span className="cs-ring-sym">%</span></span>
        </div>

        <p className="cs-load-step">{LOADING_STEPS[stepIdx]}</p>

        <div className="cs-prog-track">
          <div className="cs-prog-fill" style={{ width: `${progress}%` }} />
          <div className="cs-prog-shine" style={{ left: `${progress}%` }} />
        </div>

        <p className="cs-load-sub">Personalizing your DayZero experience…</p>
      </div>
    </div>
  )
}

// ─── Welcome phase ────────────────────────────────────────────────────────────

function WelcomeView({ userName, onEnter }) {
  return (
    <div className="cs-root cs-root--welcome">
      <FloatingDots />
      <div className="cs-welcome-burst" aria-hidden="true" />

      <div className="cs-welcome-box">
        <p className="cs-welcome-line1">
          <AnimatedText text="Welcome to" baseDelay={0.08} charClass="cs-wchar1" />
        </p>
        <p className="cs-welcome-line2">
          <AnimatedText text="Amdocs DayZero" baseDelay={0.5} charClass="cs-wchar2" />
        </p>

        <p className="cs-welcome-name cs-fade-up" style={{ animationDelay: '1.4s' }}>
          Hey, <span className="cs-welcome-hi">{userName}</span> 👋
        </p>

        <p className="cs-welcome-tagline cs-fade-up" style={{ animationDelay: '1.62s' }}>
          Your personalised learning journey is ready.<br />
          Let&apos;s make your first day count.
        </p>

        <button
          type="button"
          className="cs-enter-btn cs-fade-up"
          style={{ animationDelay: '1.9s' }}
          onClick={onEnter}
        >
          Enter DayZero
          <span className="cs-arrow">→</span>
        </button>
      </div>
    </div>
  )
}

// ─── Page root ────────────────────────────────────────────────────────────────

function CareerSelectionPage({ session }) {
  const navigate = useNavigate()
  const profileKey = getInternProfileKey(session.userId)
  const existing = getStorageJson(profileKey, null)

  const [phase, setPhase] = useState(PHASE.WIZARD)
  const [step, setStep] = useState(1)
  const [slideDir, setSlideDir] = useState('forward')

  const [tracks, setTracks] = useState(existing?.careerInterests ?? [])
  const [learnPref, setLearnPref] = useState(existing?.learningPreference ?? null)
  const [startPoint, setStartPoint] = useState(existing?.startingPoint ?? null)

  const toggleTrack = (id) => {
    setTracks((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev,
    )
  }

  const handleNext = () => {
    if (step < 3) {
      setSlideDir('forward')
      setStep((s) => s + 1)
    } else {
      // Save all preferences then go to loading
      setStorageJson(profileKey, {
        ...existing,
        careerInterests: tracks,
        learningPreference: learnPref,
        startingPoint: startPoint,
        generatedPlan: null,
        planId: null,
        updatedAt: new Date().toISOString(),
      })
      setPhase(PHASE.LOADING)
    }
  }

  const handleBack = () => {
    setSlideDir('back')
    setStep((s) => s - 1)
  }

  if (phase === PHASE.LOADING) return <LoadingView onDone={() => setPhase(PHASE.WELCOME)} />
  if (phase === PHASE.WELCOME)
    return <WelcomeView userName={session.name ?? session.userId} onEnter={() => navigate('/intern/training-plan')} />

  return (
    <WizardView
      step={step}
      slideDir={slideDir}
      tracks={tracks}
      learnPref={learnPref}
      startPoint={startPoint}
      onToggleTrack={toggleTrack}
      onSelectLearn={setLearnPref}
      onSelectStart={setStartPoint}
      onNext={handleNext}
      onBack={handleBack}
    />
  )
}

export default CareerSelectionPage
