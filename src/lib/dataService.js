import { supabase } from './supabaseClient'

// Helper for local storage fallback
const getLocal = (key, defaultVal) => {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultVal
  } catch {
    return defaultVal
  }
}

const setLocal = (key, val) => {
  try {
    localStorage.setItem(key, JSON.stringify(val))
  } catch (e) {
    console.error('Local storage error', e)
  }
}

// -------------------------------------------------------------
// NOTES SERVICE
// -------------------------------------------------------------
export const NotesService = {
  async getAll(userId) {
    try {
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.warn('Supabase notes error, falling back to local:', error.message)
        return getLocal(`apex_notes_${userId}`, [])
      }
      return data || []
    } catch {
      return getLocal(`apex_notes_${userId}`, [])
    }
  },

  async create(userId, noteData) {
    const payload = {
      title: noteData.title,
      content: noteData.content,
      is_pinned: !!noteData.is_pinned,
      color: noteData.color || 'default',
      tag: noteData.tag || 'General',
      user_id: userId
    }

    try {
      // First attempt: full payload with user_id & metadata
      const { data, error } = await supabase.from('notes').insert(payload).select().single()
      if (!error && data) return data

      // Second attempt: basic payload if extra columns don't exist yet in DB
      const basicPayload = { title: noteData.title, content: noteData.content }
      const { data: bData, error: bError } = await supabase.from('notes').insert(basicPayload).select().single()
      if (!bError && bData) {
        return { ...bData, ...payload, id: bData.id }
      }
      throw error || bError
    } catch (err) {
      console.warn('Saving note locally due to DB schema:', err)
      const localNotes = getLocal(`apex_notes_${userId}`, [])
      const newNote = {
        ...payload,
        id: Date.now(),
        created_at: new Date().toISOString()
      }
      setLocal(`apex_notes_${userId}`, [newNote, ...localNotes])
      return newNote
    }
  },

  async update(userId, id, updates) {
    try {
      const { data, error } = await supabase
        .from('notes')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (!error && data) return data
      throw error
    } catch (err) {
      console.warn('Updating note locally:', err)
      const localNotes = getLocal(`apex_notes_${userId}`, [])
      const updated = localNotes.map(n => n.id === id ? { ...n, ...updates } : n)
      setLocal(`apex_notes_${userId}`, updated)
      return { id, ...updates }
    }
  },

  async delete(userId, id) {
    try {
      const { error } = await supabase.from('notes').delete().eq('id', id)
      if (error) throw error
    } catch (err) {
      console.warn('Deleting note locally:', err)
    }
    const localNotes = getLocal(`apex_notes_${userId}`, [])
    setLocal(`apex_notes_${userId}`, localNotes.filter(n => n.id !== id))
    return true
  }
}

// -------------------------------------------------------------
// TASKS SERVICE
// -------------------------------------------------------------
export const TasksService = {
  async getAll(userId) {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        return getLocal(`apex_tasks_${userId}`, [
          {
            id: 'demo-1',
            title: 'Set up Supabase SQL schema for APEX',
            description: 'Run the provided schema in your Supabase dashboard to enable cloud sync',
            status: 'todo',
            priority: 'high',
            tag: 'Dev',
            due_date: new Date().toISOString().split('T')[0]
          },
          {
            id: 'demo-2',
            title: 'Review today’s high-priority deliverables',
            description: 'Check management dashboard & update progress',
            status: 'in_progress',
            priority: 'medium',
            tag: 'Work',
            due_date: new Date().toISOString().split('T')[0]
          },
          {
            id: 'demo-3',
            title: 'Welcome to your new Command Center',
            description: 'Your life & work operating system is ready to use!',
            status: 'completed',
            priority: 'low',
            tag: 'General',
            due_date: new Date().toISOString().split('T')[0]
          }
        ])
      }
      return data || []
    } catch {
      return getLocal(`apex_tasks_${userId}`, [])
    }
  },

  async create(userId, taskData) {
    const payload = {
      title: taskData.title,
      description: taskData.description || '',
      status: taskData.status || 'todo',
      priority: taskData.priority || 'medium',
      due_date: taskData.due_date || new Date().toISOString().split('T')[0],
      tag: taskData.tag || 'Work',
      user_id: userId
    }

    try {
      const { data, error } = await supabase.from('tasks').insert(payload).select().single()
      if (!error && data) return data
      throw error
    } catch {
      const localTasks = getLocal(`apex_tasks_${userId}`, [])
      const newTask = {
        ...payload,
        id: 't_' + Date.now(),
        created_at: new Date().toISOString()
      }
      setLocal(`apex_tasks_${userId}`, [newTask, ...localTasks])
      return newTask
    }
  },

  async update(userId, id, updates) {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (!error && data) return data
      throw error
    } catch {
      const localTasks = getLocal(`apex_tasks_${userId}`, [])
      const updated = localTasks.map(t => t.id === id ? { ...t, ...updates } : t)
      setLocal(`apex_tasks_${userId}`, updated)
      return { id, ...updates }
    }
  },

  async delete(userId, id) {
    try {
      await supabase.from('tasks').delete().eq('id', id)
    } catch {}
    const localTasks = getLocal(`apex_tasks_${userId}`, [])
    setLocal(`apex_tasks_${userId}`, localTasks.filter(t => t.id !== id))
    return true
  }
}

// -------------------------------------------------------------
// HABITS SERVICE
// -------------------------------------------------------------
export const HabitsService = {
  async getAll(userId) {
    try {
      const { data, error } = await supabase.from('habits').select('*')
      if (error || !data || data.length === 0) {
        return getLocal(`apex_habits_${userId}`, [
          { id: 'h-1', title: 'Deep Work (2 Hours)', emoji: '💻', streak: 5, history: [new Date().toISOString().split('T')[0]] },
          { id: 'h-2', title: 'Drink 3L of Water', emoji: '💧', streak: 7, history: [new Date().toISOString().split('T')[0]] },
          { id: 'h-3', title: 'Gym / 30 Min Exercise', emoji: '🏋️', streak: 3, history: [] },
          { id: 'h-4', title: 'Read 15 Pages', emoji: '📖', streak: 4, history: [] }
        ])
      }
      return data
    } catch {
      return getLocal(`apex_habits_${userId}`, [])
    }
  },

  async toggleToday(userId, habitId, habits) {
    const today = new Date().toISOString().split('T')[0]
    const habit = habits.find(h => h.id === habitId)
    if (!habit) return habits

    const history = Array.isArray(habit.history) ? [...habit.history] : []
    const isCompleted = history.includes(today)
    
    let updatedHistory
    let updatedStreak = habit.streak || 0

    if (isCompleted) {
      updatedHistory = history.filter(d => d !== today)
      updatedStreak = Math.max(0, updatedStreak - 1)
    } else {
      updatedHistory = [...history, today]
      updatedStreak += 1
    }

    const updates = { history: updatedHistory, streak: updatedStreak }

    try {
      await supabase.from('habits').update(updates).eq('id', habitId)
    } catch {}

    const updatedList = habits.map(h => h.id === habitId ? { ...h, ...updates } : h)
    setLocal(`apex_habits_${userId}`, updatedList)
    return updatedList
  },

  async create(userId, { title, emoji }) {
    const payload = {
      title,
      emoji: emoji || '🎯',
      streak: 0,
      history: [],
      user_id: userId
    }

    try {
      const { data, error } = await supabase.from('habits').insert(payload).select().single()
      if (!error && data) return data
      throw error
    } catch {
      const local = getLocal(`apex_habits_${userId}`, [])
      const newHabit = { ...payload, id: 'h_' + Date.now() }
      setLocal(`apex_habits_${userId}`, [...local, newHabit])
      return newHabit
    }
  },

  async delete(userId, habitId) {
    try {
      await supabase.from('habits').delete().eq('id', habitId)
    } catch {}
    const local = getLocal(`apex_habits_${userId}`, [])
    setLocal(`apex_habits_${userId}`, local.filter(h => h.id !== habitId))
    return true
  }
}
