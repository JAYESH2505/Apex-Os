import React from 'react'
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  Flame, 
  Plus, 
  StickyNote, 
  ArrowUpRight, 
  Sparkles,
  TrendingUp,
  Calendar,
  AlertCircle
} from 'lucide-react'

export function DashboardView({ 
  user, 
  tasks, 
  habits, 
  notes, 
  onToggleTask, 
  onToggleHabit, 
  setActiveTab,
  onOpenCreateTask,
  onOpenCreateNote
}) {
  const todayStr = new Date().toISOString().split('T')[0]
  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  })

  // Task metrics
  const completedTasks = tasks.filter(t => t.status === 'completed')
  const pendingTasks = tasks.filter(t => t.status !== 'completed')
  const taskProgress = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0

  // Habit metrics
  const habitsDoneToday = habits.filter(h => Array.isArray(h.history) && h.history.includes(todayStr))
  const habitProgress = habits.length > 0 ? Math.round((habitsDoneToday.length / habits.length) * 100) : 0
  const maxStreak = habits.reduce((max, h) => Math.max(max, h.streak || 0), 0)

  // Priority tasks
  const urgentTasks = tasks
    .filter(t => t.status !== 'completed')
    .slice(0, 4)

  // Pinned & Recent notes
  const recentNotes = [...notes]
    .sort((a, b) => (b.is_pinned ? 1 : 0) - (a.is_pinned ? 1 : 0))
    .slice(0, 3)

  return (
    <div className="dashboard-container">
      {/* Hero Welcome */}
      <div className="dashboard-hero">
        <div className="hero-content">
          <div className="hero-badge">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Daily Command Center</span>
          </div>
          <h1 className="hero-title">
            Welcome back, <span className="gradient-text">{user?.email?.split('@')[0] || 'Commander'}</span>
          </h1>
          <p className="hero-subtitle">
            Here is your daily execution summary for <span className="text-highlight">{todayFormatted}</span>.
          </p>
        </div>

        <div className="hero-actions">
          <button className="btn btn-secondary" onClick={() => setActiveTab('tasks')}>
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </button>
          <button className="btn btn-primary" onClick={() => setActiveTab('notes')}>
            <StickyNote className="w-4 h-4" />
            <span>New Note</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="metrics-grid">
        {/* Metric 1 */}
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Task Completion</span>
            <div className="metric-icon-box bg-indigo-500-10">
              <CheckCircle2 className="metric-icon text-indigo-400" />
            </div>
          </div>
          <div className="metric-body">
            <span className="metric-value">{taskProgress}%</span>
            <span className="metric-sub">
              {completedTasks.length} of {tasks.length} tasks completed
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill bg-indigo" style={{ width: `${taskProgress}%` }} />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Daily Habit Streak</span>
            <div className="metric-icon-box bg-amber-500-10">
              <Flame className="metric-icon text-amber-400" />
            </div>
          </div>
          <div className="metric-body">
            <span className="metric-value">{maxStreak} <span className="text-sm font-normal text-muted">days</span></span>
            <span className="metric-sub">
              {habitsDoneToday.length}/{habits.length} habits done today ({habitProgress}%)
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill bg-amber" style={{ width: `${habitProgress}%` }} />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Knowledge & Notes</span>
            <div className="metric-icon-box bg-emerald-500-10">
              <StickyNote className="metric-icon text-emerald-400" />
            </div>
          </div>
          <div className="metric-body">
            <span className="metric-value">{notes.length}</span>
            <span className="metric-sub">
              {notes.filter(n => n.is_pinned).length} pinned to quick access
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill bg-emerald" style={{ width: `${Math.min(100, notes.length * 10)}%` }} />
          </div>
        </div>
      </div>

      {/* Split Section: Today's Tasks & Habits */}
      <div className="dashboard-split">
        {/* Left Column: Today's Focus */}
        <div className="panel-card">
          <div className="panel-header">
            <div className="panel-title-group">
              <CheckCircle2 className="w-5 h-5 text-indigo-400" />
              <h2>Today's Focus</h2>
              <span className="counter-badge">{pendingTasks.length}</span>
            </div>
            <button className="link-action" onClick={() => setActiveTab('tasks')}>
              <span>View All</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="panel-body">
            {urgentTasks.length === 0 ? (
              <div className="empty-mini">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 opacity-60" />
                <p>All caught up! No pending urgent tasks.</p>
              </div>
            ) : (
              <div className="task-mini-list">
                {urgentTasks.map(task => (
                  <div key={task.id} className="task-mini-item">
                    <button 
                      className="check-btn" 
                      onClick={() => onToggleTask(task.id)}
                      title="Mark complete"
                    >
                      <Circle className="w-4 h-4 text-muted hover:text-indigo-400" />
                    </button>
                    <div className="task-mini-content">
                      <span className="task-mini-title">{task.title}</span>
                      <div className="task-mini-meta">
                        <span className={`priority-tag priority-${task.priority}`}>
                          {task.priority}
                        </span>
                        {task.tag && <span className="tag-pill">{task.tag}</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Daily Habits */}
        <div className="panel-card">
          <div className="panel-header">
            <div className="panel-title-group">
              <Flame className="w-5 h-5 text-amber-400" />
              <h2>Daily Routines</h2>
              <span className="counter-badge">{habitsDoneToday.length}/{habits.length}</span>
            </div>
            <button className="link-action" onClick={() => setActiveTab('habits')}>
              <span>Habit Tracker</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="panel-body">
            {habits.length === 0 ? (
              <div className="empty-mini">
                <Flame className="w-8 h-8 text-amber-400 opacity-60" />
                <p>No habits configured. Create your daily routines!</p>
              </div>
            ) : (
              <div className="habit-mini-list">
                {habits.map(habit => {
                  const isDone = Array.isArray(habit.history) && habit.history.includes(todayStr)
                  return (
                    <div 
                      key={habit.id} 
                      className={`habit-mini-item ${isDone ? 'done' : ''}`}
                      onClick={() => onToggleHabit(habit.id)}
                    >
                      <div className="habit-mini-left">
                        <span className="habit-mini-emoji">{habit.emoji || '🎯'}</span>
                        <div className="habit-mini-info">
                          <span className="habit-mini-title">{habit.title}</span>
                          <span className="habit-mini-streak">
                            🔥 {habit.streak || 0} day streak
                          </span>
                        </div>
                      </div>
                      <div className={`habit-toggle ${isDone ? 'checked' : ''}`}>
                        {isDone ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Notes Bar */}
      <div className="panel-card mt-6">
        <div className="panel-header">
          <div className="panel-title-group">
            <StickyNote className="w-5 h-5 text-emerald-400" />
            <h2>Quick Notes & Ideas</h2>
            <span className="counter-badge">{notes.length}</span>
          </div>
          <button className="link-action" onClick={() => setActiveTab('notes')}>
            <span>Open Notebook</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="panel-body">
          {recentNotes.length === 0 ? (
            <div className="empty-mini">
              <StickyNote className="w-8 h-8 text-muted opacity-60" />
              <p>No notes written yet. Jot down your first idea!</p>
            </div>
          ) : (
            <div className="notes-preview-grid">
              {recentNotes.map(note => (
                <div 
                  key={note.id} 
                  className={`note-preview-card color-${note.color || 'default'}`}
                  onClick={() => setActiveTab('notes')}
                >
                  <div className="note-preview-top">
                    <span className="note-preview-title">{note.title}</span>
                    {note.is_pinned && <span className="pin-indicator">📌</span>}
                  </div>
                  <p className="note-preview-content">
                    {note.content || 'Empty note...'}
                  </p>
                  <div className="note-preview-footer">
                    <span className="tag-pill">{note.tag || 'General'}</span>
                    <span className="note-date">
                      {new Date(note.created_at || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
