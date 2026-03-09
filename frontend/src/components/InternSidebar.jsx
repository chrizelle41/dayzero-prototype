import { NavLink } from 'react-router-dom'
import { LayoutGrid, FolderGit2, Code2, ListTodo, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react'

const NAV_GROUPS = [
  {
    label: 'Overview',
    links: [
      { to: '/intern/dashboard',      label: 'Dashboard',        icon: LayoutGrid, accent: '#818cf8' },
    ],
  },
  {
    label: 'My Work',
    links: [
      { to: '/intern/training-plan',  label: 'Training Plan',    icon: BookOpen,   accent: '#34d399' },
      { to: '/intern/tasks',          label: 'Tasks',            icon: ListTodo,   accent: '#fb923c' },
    ],
  },
  {
    label: 'Workspace',
    links: [
      { to: '/intern/repository',     label: 'Repository',       icon: FolderGit2, accent: '#22d3ee' },
      { to: '/intern/task-workspace', label: 'Simulated IDE',    icon: Code2,      accent: '#f472b6' },
    ],
  },
]

function InternSidebar({ isCollapsed, onToggleCollapse }) {
  return (
    <aside className={`isb ${isCollapsed ? 'isb--collapsed' : ''}`}>
      {/* Top brand mark visible in collapsed mode */}
      {isCollapsed && (
        <div className="isb__mini-brand" aria-hidden="true">
          <span className="isb__mini-dot" />
        </div>
      )}

      {NAV_GROUPS.map((group) => (
        <div key={group.label} className="isb__group">
          {!isCollapsed && <p className="isb__group-label">{group.label}</p>}
          <nav className="isb__nav">
            {group.links.map((entry) => {
              const Icon = entry.icon
              return (
                <NavLink
                  key={entry.to}
                  to={entry.to}
                  title={isCollapsed ? entry.label : undefined}
                  className={({ isActive }) =>
                    `isb__link ${isActive ? 'isb__link--active' : ''}`
                  }
                  style={{ '--link-accent': entry.accent }}
                >
                  <span className="isb__link-icon">
                    <Icon size={15} />
                  </span>
                  {!isCollapsed && <span className="isb__link-label">{entry.label}</span>}
                </NavLink>
              )
            })}
          </nav>
        </div>
      ))}

      {/* Collapse toggle */}
      <button
        type="button"
        className="isb__toggle"
        onClick={() => onToggleCollapse(!isCollapsed)}
        title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        {!isCollapsed && <span>Collapse</span>}
      </button>
    </aside>
  )
}

export default InternSidebar
