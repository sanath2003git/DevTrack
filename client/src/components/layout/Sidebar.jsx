import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import Icon from '../common/Icon.jsx'

const primaryNavigation = [
  { label: 'Overview', icon: 'grid', path: '/' },
  { label: 'Projects', icon: 'briefcase', path: '/projects' },
  { label: 'Tasks', icon: 'checkSquare', path: '/tasks' },
  { label: 'Activity', icon: 'activity', path: '/activity' },
]

function getInitials(name) {
  if (typeof name !== 'string' || !name.trim()) {
    return 'DT'
  }

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

function Sidebar({ activeSection, isOpen, onClose }) {
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState(null)

  function navigateTo(path) {
    navigate(path)
    onClose()
  }

  async function handleLogout() {
    if (isLoggingOut) {
      return
    }

    setIsLoggingOut(true)
    setLogoutError(null)

    try {
      const result = await logout()
      if (result.cleared) {
        onClose()
        navigate('/login', { replace: true })
      } else {
        setLogoutError(result.message)
      }
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <>
      {isOpen && (
        <button
          aria-label="Close navigation menu"
          className="sidebar-backdrop"
          onClick={onClose}
          type="button"
        />
      )}
      <aside
        aria-label="Main sidebar"
        className={`sidebar${isOpen ? ' sidebar--open' : ''}`}
      >
        <div className="brand">
          <div className="brand__mark" aria-hidden="true">
            <Icon name="command" size={20} />
          </div>
          <span className="brand__name">devtrack</span>
          <span className="brand__badge">BETA</span>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-switcher__avatar" aria-hidden="true">D</div>
          <div className="workspace-switcher__copy">
            <span className="workspace-switcher__label">Workspace</span>
            <span className="workspace-switcher__name">Personal space</span>
          </div>
          <Icon className="workspace-switcher__chevron" name="chevronDown" size={16} />
        </div>

        <nav className="sidebar__navigation">
          <p className="sidebar__label">WORKSPACE</p>
          <ul className="navigation-list">
            {primaryNavigation.map(({ label, icon, path }) => (
              <li key={label}>
                <button
                  aria-current={activeSection === label ? 'page' : undefined}
                  className={`navigation-link${activeSection === label ? ' navigation-link--active' : ''}`}
                  onClick={() => navigateTo(path)}
                  type="button"
                >
                  <Icon name={icon} size={19} />
                  <span>{label}</span>
                </button>
              </li>
            ))}
          </ul>

          <p className="sidebar__label sidebar__label--spaced">PREFERENCES</p>
          <ul className="navigation-list">
            <li>
              <button
                aria-current={activeSection === 'Settings' ? 'page' : undefined}
                className={`navigation-link${activeSection === 'Settings' ? ' navigation-link--active' : ''}`}
                onClick={() => navigateTo('/settings')}
                type="button"
              >
                <Icon name="settings" size={19} />
                <span>Settings</span>
              </button>
            </li>
          </ul>
        </nav>

        <div className="sidebar__footer">
          <div className="plan-card">
            <span className="plan-card__icon"><Icon name="sparkles" size={17} /></span>
            <div>
              <p className="plan-card__title">Your space, in focus</p>
              <p className="plan-card__description">A calmer way to track your work.</p>
            </div>
          </div>
          <div className="profile">
            <div className="profile__avatar" aria-hidden="true">
              {getInitials(user?.name)}
            </div>
            <div className="profile__copy">
              <span className="profile__name">{user?.name || 'DevTrack workspace'}</span>
              <span className="profile__detail">{user?.email || 'Local preview'}</span>
            </div>
            <button
              aria-label="Sign out"
              className="icon-button profile__more"
              disabled={isLoggingOut}
              onClick={handleLogout}
              title="Sign out"
              type="button"
            >
              <Icon name="logOut" size={16} />
            </button>
          </div>
          {logoutError && (
            <p
              className="mt-2 rounded-lg border border-dt-error/40 bg-dt-error/10 px-2.5 py-2 text-xs text-dt-text-main"
              role="alert"
            >
              {logoutError}
            </p>
          )}
        </div>
      </aside>
    </>
  )
}

export default Sidebar
