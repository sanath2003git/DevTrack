import Icon from '../components/common/Icon.jsx'

function PlaceholderPage({ title }) {
  return (
    <section className="placeholder-page">
      <div className="placeholder-page__icon"><Icon name="sparkles" size={22} /></div>
      <span className="eyebrow"><span className="eyebrow__dot" /> DEVTRACK WORKSPACE</span>
      <h2>{title}</h2>
      <p>This space is part of the DevTrack foundation. Its features will be added in a later development phase.</p>
    </section>
  )
}

export default PlaceholderPage
