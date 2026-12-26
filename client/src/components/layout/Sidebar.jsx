import Icon from '../common/Icon.jsx'

const primaryNavigation = [
  { label: 'Overview', icon: 'grid' },
  { label: 'Projects', icon: 'briefcase' },
  { label: 'Tasks', icon: 'checkSquare' },
  { label: 'Activity', icon: 'activity' },
]

function Sidebar({ activeSection, onNavigate, isOpen, onClose }) {
  function navigateTo(section) {
    onNavigate(section)
    onClose()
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
            {primaryNavigation.map(({ label, icon }) => (
              <li key={label}>
                <button
                  aria-current={activeSection === label ? 'page' : undefined}
                  className={`navigation-link${activeSection === label ? ' navigation-link--active' : ''}`}
                  onClick={() => navigateTo(label)}
                  type="button"
                >
                  <Icon name={icon} size={19} />
                  <span>{label}</span>
                  {label === 'Tasks' && <span className="navigation-link__count">0</span>}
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
                onClick={() => navigateTo('Settings')}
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
            <div className="profile__avatar" aria-hidden="true">DT</div>
            <div className="profile__copy">
              <span className="profile__name">DevTrack workspace</span>
              <span className="profile__detail">Local preview</span>
            </div>
            <button aria-label="Workspace profile options" className="icon-button profile__more" type="button">
              <span aria-hidden="true">···</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
