import { useAuth } from '../../hooks/useAuth.js'
import Icon from '../common/Icon.jsx'

function getInitial(name) {
  if (typeof name !== 'string' || !name.trim()) {
    return 'D'
  }

  return name.trim()[0].toUpperCase()
}

function TopNavigation({ title, onMenuClick }) {
  const { user } = useAuth()

  return (
    <header className="top-navigation">
      <div className="top-navigation__heading">
        <button
          aria-label="Open navigation menu"
          className="icon-button top-navigation__menu"
          onClick={onMenuClick}
          type="button"
        >
          <Icon name="menu" size={20} />
        </button>
        <span className="top-navigation__breadcrumb">Workspace</span>
        <span className="top-navigation__divider">/</span>
        <h1 className="top-navigation__title">{title}</h1>
      </div>
      <div className="top-navigation__actions">
        <span className="top-navigation__hint">Your projects, in one place</span>
        <div
          aria-label={user?.name || 'DevTrack workspace'}
          className="top-navigation__user"
          title={user?.name || undefined}
        >
          {getInitial(user?.name)}
        </div>
      </div>
    </header>
  )
}

export default TopNavigation
