import React, { useEffect, useState } from 'react'
import { supabase } from './lib/supabaseClient'
import { NotesService, TasksService, HabitsService } from './lib/dataService'
import { Auth } from './components/Auth'
import { Navbar } from './components/Navbar'
import { DashboardView } from './components/DashboardView'
import { TasksView } from './components/TasksView'
import { HabitsView } from './components/HabitsView'
import { NotesView } from './components/NotesView'
import { Toast } from './components/Toast'

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('dashboard')

  // Core application entities
  const [notes, setNotes] = useState([])
  const [tasks, setTasks] = useState([])
  const [habits, setHabits] = useState([])

  // Toast feedback state
  const [toast, setToast] = useState(null)

  function showToast({ type, message }) {
    setToast({ type, message })
    setTimeout(() => {
      setToast(null)
    }, 3200)
  }

  // 1. Listen to Supabase auth state
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      setLoading(false)
    })

    return () => data.subscription.unsubscribe()
  }, [])

  // 2. Fetch all user data when logged in
  useEffect(() => {
    if (!session?.user?.id) return

    async function loadAllData() {
      const uid = session.user.id
      try {
        const [nList, tList, hList] = await Promise.all([
          NotesService.getAll(uid),
          TasksService.getAll(uid),
          HabitsService.getAll(uid)
        ])
        setNotes(nList)
        setTasks(tList)
        setHabits(hList)
      } catch (err) {
        console.error('Error loading initial data:', err)
      }
    }

    loadAllData()
  }, [session])

  // ==========================================
  // TASK HANDLERS
  // ==========================================
  async function handleAddTask(taskData) {
    if (!session?.user?.id) return
    const newTask = await TasksService.create(session.user.id, taskData)
    setTasks(curr => [newTask, ...curr])
    showToast({ type: 'success', message: 'Task added to your pipeline!' })
  }

  async function handleUpdateTask(id, updates) {
    if (!session?.user?.id) return
    setTasks(curr => curr.map(t => t.id === id ? { ...t, ...updates } : t))
    await TasksService.update(session.user.id, id, updates)
  }

  async function handleDeleteTask(id) {
    if (!session?.user?.id) return
    setTasks(curr => curr.filter(t => t.id !== id))
    await TasksService.delete(session.user.id, id)
    showToast({ type: 'info', message: 'Task removed.' })
  }

  async function handleToggleTask(id) {
    const task = tasks.find(t => t.id === id)
    if (!task) return
    const newStatus = task.status === 'completed' ? 'todo' : 'completed'
    handleUpdateTask(id, { status: newStatus })
  }

  // ==========================================
  // HABIT HANDLERS
  // ==========================================
  async function handleToggleHabit(habitId) {
    if (!session?.user?.id) return
    const updatedList = await HabitsService.toggleToday(session.user.id, habitId, habits)
    setHabits(updatedList)
    showToast({ type: 'success', message: 'Daily streak updated!' })
  }

  async function handleAddHabit(habitData) {
    if (!session?.user?.id) return
    const newHabit = await HabitsService.create(session.user.id, habitData)
    setHabits(curr => [...curr, newHabit])
    showToast({ type: 'success', message: 'New habit tracked!' })
  }

  async function handleDeleteHabit(habitId) {
    if (!session?.user?.id) return
    setHabits(curr => curr.filter(h => h.id !== habitId))
    await HabitsService.delete(session.user.id, habitId)
    showToast({ type: 'info', message: 'Habit removed.' })
  }

  // ==========================================
  // NOTE HANDLERS
  // ==========================================
  async function handleAddNote(noteData) {
    if (!session?.user?.id) return
    const newNote = await NotesService.create(session.user.id, noteData)
    setNotes(curr => [newNote, ...curr])
  }

  async function handleUpdateNote(id, updates) {
    if (!session?.user?.id) return
    setNotes(curr => curr.map(n => n.id === id ? { ...n, ...updates } : n))
    await NotesService.update(session.user.id, id, updates)
  }

  async function handleDeleteNote(id) {
    if (!session?.user?.id) return
    setNotes(curr => curr.filter(n => n.id !== id))
    await NotesService.delete(session.user.id, id)
    showToast({ type: 'info', message: 'Note deleted.' })
  }

  // ==========================================
  // RENDER STATES
  // ==========================================
  if (loading) {
    return (
      <div className="app-loading-screen">
        <div className="spinner-orbit" />
        <p>Initializing APEX OS...</p>
      </div>
    )
  }

  if (!session) {
    return <Auth />
  }

  // Stats for the top navigation bar
  const navStats = {
    pendingTasks: tasks.filter(t => t.status !== 'completed').length,
    streak: habits.reduce((max, h) => Math.max(max, h.streak || 0), 0),
    totalNotes: notes.length
  }

  return (
    <div className="app-layout">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        session={session}
        onSignOut={() => supabase.auth.signOut()}
        stats={navStats}
      />

      {/* Main View Area */}
      <main className="main-content">
        {activeTab === 'dashboard' && (
          <DashboardView
            user={session.user}
            tasks={tasks}
            habits={habits}
            notes={notes}
            onToggleTask={handleToggleTask}
            onToggleHabit={handleToggleHabit}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'tasks' && (
          <TasksView
            tasks={tasks}
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
          />
        )}

        {activeTab === 'habits' && (
          <HabitsView
            habits={habits}
            onToggleHabit={handleToggleHabit}
            onAddHabit={handleAddHabit}
            onDeleteHabit={handleDeleteHabit}
          />
        )}

        {activeTab === 'notes' && (
          <NotesView
            notes={notes}
            onAddNote={handleAddNote}
            onUpdateNote={handleUpdateNote}
            onDeleteNote={handleDeleteNote}
            showToast={showToast}
          />
        )}
      </main>

      {/* Toast notifications */}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  )
}
