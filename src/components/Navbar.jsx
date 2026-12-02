import React from 'react'
import { 
  LayoutDashboard, 
  CheckSquare, 
  Flame, 
  StickyNote, 
  LogOut, 
  Sparkles,
  User
} from 'lucide-react'

export function Navbar({ activeTab, setActiveTab, session, onSignOut, stats }) {
  const userEmail = session?.user?.email || 'User'
  const userInitial = userEmail.charAt(0).toUpperCase()

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare, badge: stats?.pendingTasks },
    { id: 'habits', label: 'Habits', icon: Flame, badge: stats?.streak ? `${stats.streak}d` : null },
    { id: 'notes', label: 'Notes', icon: StickyNote, badge: stats?.totalNotes }
  ]

  return (
    <header className="navbar">
      <div className="navbar-left">
        <div className="navbar-brand" onClick={() => setActiveTab('dashboard')}>
          <div className="brand-icon-box">
            <Sparkles className="brand-icon" />
          </div>
          <div className="brand-text">
            <span className="brand-title">APEX OS</span>
            <span className="brand-badge">PRO</span>
          </div>
        </div>

        <nav className="navbar-nav">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon className="nav-icon" />
                <span className="nav-label">{tab.label}</span>
                {tab.badge !== undefined && tab.badge !== null && (
                  <span className={`nav-badge ${tab.id === 'habits' ? 'streak-badge' : ''}`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      <div className="navbar-right">
        <div className="user-profile">
          <div className="user-avatar" title={userEmail}>
            {userInitial}
          </div>
          <div className="user-meta">
            <span className="user-email">{userEmail}</span>
            <span className="user-status">Online</span>
          </div>
        </div>

        <button 
          className="btn-logout" 
          onClick={onSignOut}
          title="Sign out of APEX OS"
        >
          <LogOut className="logout-icon" />
          <span>Exit</span>
        </button>
      </div>
    </header>
  )
}
