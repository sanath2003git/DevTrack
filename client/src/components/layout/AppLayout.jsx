import { useState } from 'react'
import Sidebar from './Sidebar.jsx'
import TopNavigation from './TopNavigation.jsx'

function AppLayout({ activeSection, onNavigate, children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  return (
    <div className="app-shell">
      <Sidebar
        activeSection={activeSection}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onNavigate={onNavigate}
      />
      <div className="app-shell__main">
        <TopNavigation
          onMenuClick={() => setIsSidebarOpen(true)}
          title={activeSection}
        />
        <main className="main-content">{children}</main>
      </div>
    </div>
  )
}

export default AppLayout
