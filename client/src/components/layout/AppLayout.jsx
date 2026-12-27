import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import TopNavigation from './TopNavigation.jsx'

const sectionTitles = {
  '/': 'Overview',
  '/projects': 'Projects',
  '/tasks': 'Tasks',
  '/activity': 'Activity',
  '/settings': 'Settings',
}

function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const { pathname } = useLocation()
  const normalizedPath = pathname.replace(/\/+$/, '') || '/'
  const activeSection =
    normalizedPath === '/projects' || normalizedPath.startsWith('/projects/')
      ? 'Projects'
      : (sectionTitles[normalizedPath] ?? 'Overview')

  return (
    <div className="app-shell">
      <Sidebar
        activeSection={activeSection}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <div className="app-shell__main">
        <TopNavigation
          onMenuClick={() => setIsSidebarOpen(true)}
          title={activeSection}
        />
        <main className="main-content"><Outlet /></main>
      </div>
    </div>
  )
}

export default AppLayout
