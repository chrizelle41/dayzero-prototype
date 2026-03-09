import { useEffect } from 'react'

/**
 * Full-screen slide-in overlay shown while signing out.
 * Calls `onDone` after the animation completes so the parent
 * can clear the session and let the router redirect to /login.
 */
function LogoutOverlay({ onDone, name }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 2200)
    return () => clearTimeout(timer)
  }, [onDone])

  const firstName = name?.split(' ')[0] ?? ''

  return (
    <div className="lo-overlay" role="status" aria-live="polite">
      <div className="lo-card">

        {/* Brand mark */}
        <div className="lo-brand">
          <div className="lo-brand__mark">
            <span className="lo-brand__dot lo-brand__dot--1" />
            <span className="lo-brand__dot lo-brand__dot--2" />
          </div>
          <div className="lo-brand__text">
            <span className="lo-brand__name">DayZero</span>
            <span className="lo-brand__sub">by Amdocs</span>
          </div>
        </div>

        {/* Spinner */}
        <div className="lo-spinner">
          <svg className="lo-spinner__svg" viewBox="0 0 44 44" fill="none">
            <circle cx="22" cy="22" r="18" stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
            <circle cx="22" cy="22" r="18" stroke="#6366f1" strokeWidth="4"
              strokeDasharray="56 56" strokeLinecap="round" />
          </svg>
        </div>

        {/* Label */}
        <p className="lo-label">
          Signing out
          <span className="lo-dots"><span>.</span><span>.</span><span>.</span></span>
        </p>
        {firstName && (
          <p className="lo-sub">See you next time, <strong>{firstName}</strong></p>
        )}

      </div>
    </div>
  )
}

export default LogoutOverlay
