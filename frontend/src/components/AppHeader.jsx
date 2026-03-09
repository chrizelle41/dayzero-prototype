import { useEffect, useRef, useState } from 'react'
import { LogOut, Settings } from 'lucide-react'

function AppHeader({ session, onLogout }) {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const avatarInitial = (session?.name?.trim()?.charAt(0) || 'U').toUpperCase()
  const firstName     = session?.name?.split(' ')[0] ?? 'Intern'

  return (
    <header className="aph">
      {/* Brand */}
      <div className="aph__brand">
        <div className="aph__brand-mark">
          <span className="aph__brand-dot aph__brand-dot--1" />
          <span className="aph__brand-dot aph__brand-dot--2" />
        </div>
        <div className="aph__brand-text">
          <span className="aph__brand-name">DayZero</span>
          <span className="aph__brand-sub">by Amdocs</span>
        </div>
      </div>

      {/* Centre status pill */}
      <div className="aph__status">
        <span className="aph__status-dot" />
        <span className="aph__status-label">Onboarding Active</span>
      </div>

      {/* Right actions */}
      <div className="aph__actions">
        <div ref={dropdownRef} className="aph__user-wrap">
          <button
            type="button"
            className="aph__user-btn"
            onClick={() => setDropdownOpen((p) => !p)}
            aria-expanded={dropdownOpen}
          >
            <div className="aph__avatar">{avatarInitial}</div>
            <div className="aph__user-info">
              <span className="aph__user-name">{firstName}</span>
              <span className="aph__user-role">{session?.role === 'intern' ? 'Intern' : 'Manager'}</span>
            </div>
            <svg className={`aph__chevron ${dropdownOpen ? 'aph__chevron--open' : ''}`} width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M2 3.5l3 3 3-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {dropdownOpen && (
            <div className="aph__dropdown">
              <div className="aph__dropdown-top">
                <div className="aph__dropdown-avatar">{avatarInitial}</div>
                <div>
                  <p className="aph__dropdown-name">{session?.name}</p>
                  <p className="aph__dropdown-email">{session?.email}</p>
                </div>
              </div>
              <hr className="aph__dropdown-divider" />
              <button type="button" className="aph__dropdown-item" onClick={onLogout}>
                <LogOut size={13} />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default AppHeader
