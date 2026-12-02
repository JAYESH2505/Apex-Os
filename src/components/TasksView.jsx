import React, { useState } from 'react'
import { 
  CheckSquare, 
  Plus, 
  Search, 
  Trash2, 
  CheckCircle2, 
  Circle, 
  Clock, 
  Tag, 
  Filter, 
  AlertCircle,
  Calendar
} from 'lucide-react'

export function TasksView({ tasks, onAddTask, onUpdateTask, onDeleteTask }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')

  // Form states for new task
  const [isAdding, setIsAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('medium')
  const [tag, setTag] = useState('Work')
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0])

  function handleCreate(e) {
    e.preventDefault()
    if (!title.trim()) return

    onAddTask({
      title,
      description,
      priority,
      tag,
      due_date: dueDate,
      status: 'todo'
    })

    setTitle('')
    setDescription('')
    setPriority('medium')
    setIsAdding(false)
  }

  // Filter tasks
  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(search.toLowerCase()))
    const matchesStatus = statusFilter === 'all' ? true : t.status === statusFilter
    const matchesPriority = priorityFilter === 'all' ? true : t.priority === priorityFilter
    return matchesSearch && matchesStatus && matchesPriority
  })

  const cycleStatus = (task) => {
    const order = ['todo', 'in_progress', 'completed']
    const nextIdx = (order.indexOf(task.status) + 1) % order.length
    onUpdateTask(task.id, { status: order[nextIdx] })
  }

  const toggleComplete = (task) => {
    onUpdateTask(task.id, {
      status: task.status === 'completed' ? 'todo' : 'completed'
    })
  }

  return (
    <div className="view-container">
      {/* Header with Title and Add Button */}
      <div className="view-header">
        <div>
          <h1 className="view-title">Task Management</h1>
          <p className="view-subtitle">Organize, prioritize, and track your daily execution pipeline.</p>
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => setIsAdding(!isAdding)}
        >
          <Plus className="w-4 h-4" />
          <span>{isAdding ? 'Close Form' : 'New Task'}</span>
        </button>
      </div>

      {/* New Task Expandable Form */}
      {isAdding && (
        <form className="task-form-card" onSubmit={handleCreate}>
          <div className="form-row">
            <input 
              type="text" 
              placeholder="What needs to get done?"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="input-title"
              required
              autoFocus
            />
          </div>

          <div className="form-row">
            <input 
              type="text" 
              placeholder="Add details, links, or notes (optional)..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="input-desc"
            />
          </div>

          <div className="form-meta-row">
            <div className="meta-field">
              <label>Priority</label>
              <select value={priority} onChange={e => setPriority(e.target.value)}>
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🔵 Low</option>
              </select>
            </div>

            <div className="meta-field">
              <label>Category</label>
              <select value={tag} onChange={e => setTag(e.target.value)}>
                <option value="Work">💼 Work</option>
                <option value="Dev">💻 Dev</option>
                <option value="Personal">🌱 Personal</option>
                <option value="Health">🏋️ Health</option>
                <option value="Finance">💰 Finance</option>
              </select>
            </div>

            <div className="meta-field">
              <label>Due Date</label>
              <input 
                type="date" 
                value={dueDate} 
                onChange={e => setDueDate(e.target.value)} 
              />
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setIsAdding(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save Task
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filters & Search Bar */}
      <div className="controls-bar">
        <div className="search-box">
          <Search className="search-icon" />
          <input 
            type="text"
            placeholder="Search tasks by title or detail..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-group">
          {/* Status filters */}
          <div className="segmented-control">
            {['all', 'todo', 'in_progress', 'completed'].map(s => (
              <button
                key={s}
                className={`segment-btn ${statusFilter === s ? 'active' : ''}`}
                onClick={() => setStatusFilter(s)}
              >
                {s === 'all' ? 'All' : s.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* Priority filter */}
          <select 
            value={priorityFilter} 
            onChange={e => setPriorityFilter(e.target.value)}
            className="select-filter"
          >
            <option value="all">All Priorities</option>
            <option value="high">🔴 High</option>
            <option value="medium">🟡 Medium</option>
            <option value="low">🔵 Low</option>
          </select>
        </div>
      </div>

      {/* Tasks List */}
      <div className="tasks-container">
        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            <CheckSquare className="empty-icon" />
            <h3>No tasks found</h3>
            <p>Create a new task above or clear your filters to view tasks.</p>
          </div>
        ) : (
          <div className="tasks-list">
            {filteredTasks.map(task => {
              const isCompleted = task.status === 'completed'
              const isInProgress = task.status === 'in_progress'

              return (
                <div 
                  key={task.id} 
                  className={`task-row ${isCompleted ? 'task-completed' : ''} ${isInProgress ? 'task-inprogress' : ''}`}
                >
                  <button 
                    className="task-check" 
                    onClick={() => toggleComplete(task)}
                    title={isCompleted ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Circle className="w-5 h-5 text-muted hover:text-indigo-400" />
                    )}
                  </button>

                  <div className="task-main-info">
                    <div className="task-title-line">
                      <span className="task-title-text">{task.title}</span>
                      <span className={`priority-pill priority-${task.priority}`}>
                        {task.priority}
                      </span>
                      {task.tag && (
                        <span className="tag-pill">{task.tag}</span>
                      )}
                    </div>
                    {task.description && (
                      <p className="task-desc-text">{task.description}</p>
                    )}
                  </div>

                  <div className="task-actions-group">
                    {/* Status Pill switcher */}
                    <button 
                      className={`status-switcher-pill status-${task.status}`}
                      onClick={() => cycleStatus(task)}
                      title="Click to cycle status"
                    >
                      <span className="status-dot" />
                      <span>{task.status.replace('_', ' ')}</span>
                    </button>

                    {task.due_date && (
                      <div className="due-date-badge">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{task.due_date}</span>
                      </div>
                    )}

                    <button 
                      className="btn-icon danger" 
                      onClick={() => onDeleteTask(task.id)}
                      title="Delete task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
