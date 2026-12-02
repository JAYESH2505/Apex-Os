import React, { useState } from 'react'
import { Flame, Plus, CheckCircle2, Circle, Trash2, Trophy, Sparkles } from 'lucide-react'

export function HabitsView({ habits, onToggleHabit, onAddHabit, onDeleteHabit }) {
  const [isAdding, setIsAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [emoji, setEmoji] = useState('🔥')

  const todayStr = new Date().toISOString().split('T')[0]
  const commonEmojis = ['🔥', '💧', '🏋️', '💻', '📚', '🧘', '🥦', '🚶', '🎯', '⚡']

  // Last 7 days helper
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return {
      dateStr: d.toISOString().split('T')[0],
      dayName: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
      isToday: i === 6
    }
  })

  const completedTodayCount = habits.filter(h => 
    Array.isArray(h.history) && h.history.includes(todayStr)
  ).length

  const completionRate = habits.length > 0 
    ? Math.round((completedTodayCount / habits.length) * 100) 
    : 0

  function handleCreate(e) {
    e.preventDefault()
    if (!title.trim()) return
    onAddHabit({ title, emoji })
    setTitle('')
    setIsAdding(false)
  }

  return (
    <div className="view-container">
      {/* View Header */}
      <div className="view-header">
        <div>
          <h1 className="view-title">Habits & Routine Consistency</h1>
          <p className="view-subtitle">Build momentum, protect daily streaks, and stay accountable.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsAdding(!isAdding)}>
          <Plus className="w-4 h-4" />
          <span>{isAdding ? 'Close' : 'New Habit'}</span>
        </button>
      </div>

      {/* Overview Banner */}
      <div className="habit-stats-banner">
        <div className="banner-left">
          <div className="trophy-circle">
            <Trophy className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h3 className="banner-title">
              {completionRate === 100 ? 'All habits completed today! Legendary.' : `${completionRate}% of today's targets reached`}
            </h3>
            <p className="banner-subtitle">
              {completedTodayCount} of {habits.length} daily habits checked off for today.
            </p>
          </div>
        </div>
        <div className="banner-progress">
          <div className="progress-track lg">
            <div className="progress-fill bg-amber" style={{ width: `${completionRate}%` }} />
          </div>
        </div>
      </div>

      {/* Add Habit Expandable Card */}
      {isAdding && (
        <form className="habit-form-card" onSubmit={handleCreate}>
          <div className="form-row">
            <input 
              type="text" 
              placeholder="e.g. 30 Minutes Reading, Drink 3L Water..."
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="input-title"
              required
              autoFocus
            />
          </div>

          <div className="emoji-select-row">
            <label>Choose Icon:</label>
            <div className="emoji-picker-list">
              {commonEmojis.map(e => (
                <button
                  type="button"
                  key={e}
                  className={`emoji-btn ${emoji === e ? 'active' : ''}`}
                  onClick={() => setEmoji(e)}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <div className="form-actions mt-4">
            <button type="button" className="btn btn-ghost" onClick={() => setIsAdding(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Routine
            </button>
          </div>
        </form>
      )}

      {/* Habits Grid */}
      <div className="habits-grid">
        {habits.length === 0 ? (
          <div className="empty-state">
            <Flame className="empty-icon text-amber-400" />
            <h3>No daily routines yet</h3>
            <p>Add your first habit like "Workout" or "Read" to start tracking streaks.</p>
          </div>
        ) : (
          habits.map(habit => {
            const isDoneToday = Array.isArray(habit.history) && habit.history.includes(todayStr)

            return (
              <div 
                key={habit.id} 
                className={`habit-card ${isDoneToday ? 'completed' : ''}`}
              >
                <div className="habit-card-top">
                  <div className="habit-card-meta">
                    <span className="habit-emoji-badge">{habit.emoji || '🎯'}</span>
                    <div>
                      <h3 className="habit-card-title">{habit.title}</h3>
                      <div className="streak-pill">
                        <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        <span>{habit.streak || 0} day streak</span>
                      </div>
                    </div>
                  </div>

                  <button 
                    className="btn-icon danger" 
                    onClick={() => onDeleteHabit(habit.id)}
                    title="Delete habit"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* 7-day Mini Heatmap Matrix */}
                <div className="seven-days-matrix">
                  <span className="matrix-label">Last 7 Days:</span>
                  <div className="matrix-dots">
                    {last7Days.map(day => {
                      const completedOnDay = Array.isArray(habit.history) && habit.history.includes(day.dateStr)
                      return (
                        <div key={day.dateStr} className="matrix-col" title={`${day.dateStr}: ${completedOnDay ? 'Completed' : 'Missed'}`}>
                          <span className={`matrix-dot ${completedOnDay ? 'active' : ''} ${day.isToday ? 'today-indicator' : ''}`} />
                          <span className="matrix-day-name">{day.dayName}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Action Toggle Button */}
                <button 
                  className={`btn-habit-check ${isDoneToday ? 'done' : ''}`}
                  onClick={() => onToggleHabit(habit.id)}
                >
                  {isDoneToday ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      <span>Completed Today!</span>
                    </>
                  ) : (
                    <>
                      <Circle className="w-5 h-5" />
                      <span>Mark Done for Today</span>
                    </>
                  )}
                </button>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
