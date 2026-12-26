import { useState } from 'react'
import AppLayout from './components/layout/AppLayout.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import PlaceholderPage from './pages/PlaceholderPage.jsx'
import './App.css';

function App() {
  const [activeSection, setActiveSection] = useState('Overview')

  return (
    <AppLayout activeSection={activeSection} onNavigate={setActiveSection}>
      {activeSection === 'Overview' ? (
        <DashboardPage />
      ) : (
        <PlaceholderPage title={activeSection} />
      )}
    </AppLayout>
  )
}

export default App
