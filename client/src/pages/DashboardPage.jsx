import Icon from '../components/common/Icon.jsx'

const overviewCards = [
  { label: 'Projects', icon: 'briefcase', color: 'blue' },
  { label: 'Open tasks', icon: 'checkSquare', color: 'violet' },
  { label: 'Completed', icon: 'activity', color: 'green' },
]

function DashboardPage() {
  return (
    <div className="dashboard-page">
      <section className="welcome-panel">
        <div className="welcome-panel__copy">
          <span className="eyebrow"><span className="eyebrow__dot" /> YOUR WORKSPACE</span>
          <h2>Make room for <span>good work.</span></h2>
          <p>Your projects and tasks will come together here. Start with a clear view of what matters.</p>
        </div>
        <div aria-hidden="true" className="welcome-panel__art">
          <div className="orbit orbit--outer" />
          <div className="orbit orbit--inner" />
          <div className="orbit__center"><Icon name="command" size={28} /></div>
          <span className="orbit__spark orbit__spark--one">✳</span>
          <span className="orbit__spark orbit__spark--two">✦</span>
        </div>
      </section>

      <section aria-label="Workspace overview" className="overview-section">
        <div className="section-heading">
          <div>
            <h3>At a glance</h3>
            <p>A quick look at your workspace</p>
          </div>
          <span className="data-status"><span className="data-status__dot" /> Waiting for your data</span>
        </div>
        <div className="overview-grid">
          {overviewCards.map(({ label, icon, color }) => (
            <article className="overview-card" key={label}>
              <div className={`overview-card__icon overview-card__icon--${color}`}>
                <Icon name={icon} size={19} />
              </div>
              <div className="overview-card__content">
                <span className="overview-card__label">{label}</span>
                <span aria-label={`${label} data not connected`} className="overview-card__value">—</span>
              </div>
              <span className="overview-card__note">Not connected yet</span>
            </article>
          ))}
        </div>
      </section>

      <section className="getting-started">
        <div className="getting-started__icon"><Icon name="sparkles" size={20} /></div>
        <div>
          <h3>A thoughtful space for your next project</h3>
          <p>Your dashboard is ready. Project and task details will show up here once the application features are connected.</p>
        </div>
        <span className="getting-started__tag">FOUNDATION</span>
      </section>
    </div>
  )
}

export default DashboardPage
