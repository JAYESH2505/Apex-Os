import { useEffect, useState } from 'react'
import { supabase } from './lib/supabaseClient'

function Notes() {
  const [notes, setNotes] = useState([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // View: load notes when the page opens
  useEffect(() => {
    async function loadNotes() {
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) setError(error.message)
      else setNotes(data)
      setLoading(false)
    }
    loadNotes()
  }, [])

  function resetForm() {
    setTitle('')
    setContent('')
    setEditingId(null)
  }

  // Add or edit
  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSaving(true)

    const values = { title, content }
    const query = editingId
      ? supabase.from('notes').update(values).eq('id', editingId)
      : supabase.from('notes').insert(values)

    const { data, error } = await query.select().single()
    setSaving(false)

    if (error) {
      setError(error.message)
      return
    }

    setNotes((current) =>
      editingId
        ? current.map((note) => (note.id === data.id ? data : note))
        : [data, ...current]
    )
    resetForm()
  }

  function startEdit(note) {
    setEditingId(note.id)
    setTitle(note.title)
    setContent(note.content)
  }

  // Delete
  async function handleDelete(id) {
    if (!window.confirm('Delete this note?')) return
    setError('')

    const { error } = await supabase.from('notes').delete().eq('id', id)

    if (error) {
      setError(error.message)
      return
    }

    setNotes((current) => current.filter((note) => note.id !== id))
    if (editingId === id) resetForm()
  }

  return (
    <div>
      <h2>My Notes</h2>

      <form onSubmit={handleSubmit}>
        <input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <textarea
          placeholder="Write your note..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : editingId ? 'Update note' : 'Add note'}
        </button>
        {editingId && (
          <button type="button" onClick={resetForm}>
            Cancel
          </button>
        )}
      </form>

      {error && <p>{error}</p>}
      {loading && <p>Loading notes...</p>}
      {!loading && !error && notes.length === 0 && <p>No notes yet.</p>}

      {notes.map((note) => (
        <div key={note.id}>
          <h3>{note.title}</h3>
          <p>{note.content}</p>
          <button onClick={() => startEdit(note)}>Edit</button>
          <button onClick={() => handleDelete(note.id)}>Delete</button>
        </div>
      ))}
    </div>
  )
}

export default Notes