import React, { useState } from 'react'
import { 
  StickyNote, 
  Plus, 
  Search, 
  Pin, 
  Copy, 
  Trash2, 
  Edit3, 
  Check, 
  Tag,
  Palette
} from 'lucide-react'

export function NotesView({ notes, onAddNote, onUpdateNote, onDeleteNote, showToast }) {
  const [search, setSearch] = useState('')
  const [selectedTag, setSelectedTag] = useState('all')
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)

  // Form states
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [color, setColor] = useState('default')
  const [tag, setTag] = useState('General')
  const [isPinned, setIsPinned] = useState(false)

  // Copy indicator state
  const [copiedId, setCopiedId] = useState(null)

  const colorOptions = [
    { id: 'default', label: 'Dark Slate', class: 'color-default' },
    { id: 'indigo', label: 'Indigo', class: 'color-indigo' },
    { id: 'emerald', label: 'Emerald', class: 'color-emerald' },
    { id: 'amber', label: 'Amber', class: 'color-amber' },
    { id: 'rose', label: 'Rose', class: 'color-rose' },
    { id: 'violet', label: 'Violet', class: 'color-violet' }
  ]

  const tags = ['All', 'General', 'Ideas', 'Work', 'Personal', 'Code']

  function resetForm() {
    setTitle('')
    setContent('')
    setColor('default')
    setTag('General')
    setIsPinned(false)
    setEditingId(null)
    setIsAdding(false)
  }

  function startEdit(note) {
    setEditingId(note.id)
    setTitle(note.title)
    setContent(note.content || '')
    setColor(note.color || 'default')
    setTag(note.tag || 'General')
    setIsPinned(!!note.is_pinned)
    setIsAdding(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) return

    if (editingId) {
      onUpdateNote(editingId, {
        title,
        content,
        color,
        tag,
        is_pinned: isPinned
      })
      showToast?.({ type: 'success', message: 'Note updated successfully!' })
    } else {
      onAddNote({
        title,
        content,
        color,
        tag,
        is_pinned: isPinned
      })
      showToast?.({ type: 'success', message: 'New note created!' })
    }

    resetForm()
  }

  function handleCopy(note) {
    const textToCopy = `${note.title}\n\n${note.content || ''}`
    navigator.clipboard.writeText(textToCopy)
    setCopiedId(note.id)
    showToast?.({ type: 'info', message: 'Note copied to clipboard!' })
    setTimeout(() => setCopiedId(null), 2000)
  }

  // Filter notes
  const filteredNotes = notes.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(search.toLowerCase()) ||
      (n.content && n.content.toLowerCase().includes(search.toLowerCase()))
    const matchesTag = selectedTag === 'all' || selectedTag === 'All' ? true : n.tag === selectedTag
    return matchesSearch && matchesTag
  })

  // Separate pinned and unpinned
  const pinnedNotes = filteredNotes.filter(n => n.is_pinned)
  const otherNotes = filteredNotes.filter(n => !n.is_pinned)

  return (
    <div className="view-container">
      {/* Header */}
      <div className="view-header">
        <div>
          <h1 className="view-title">Smart Notes & Knowledge Hub</h1>
          <p className="view-subtitle">Store documentation, snippets, meeting takeaways, and quick thoughts.</p>
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => {
            if (isAdding) resetForm()
            else setIsAdding(true)
          }}
        >
          <Plus className="w-4 h-4" />
          <span>{isAdding ? 'Close Composer' : 'New Note'}</span>
        </button>
      </div>

      {/* Note Composer Form */}
      {isAdding && (
        <form className={`note-composer-card color-${color}`} onSubmit={handleSubmit}>
          <div className="composer-header">
            <input 
              type="text" 
              placeholder="Note Title..."
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="composer-title-input"
              required
              autoFocus
            />
            <button 
              type="button" 
              className={`pin-toggle-btn ${isPinned ? 'active' : ''}`}
              onClick={() => setIsPinned(!isPinned)}
              title={isPinned ? 'Unpin note' : 'Pin note to top'}
            >
              <Pin className="w-4 h-4" />
            </button>
          </div>

          <textarea 
            placeholder="Write markdown, code snippets, or thoughts here..."
            value={content}
            onChange={e => setContent(e.target.value)}
            className="composer-textarea"
            rows={5}
          />

          <div className="composer-footer">
            <div className="composer-options">
              {/* Color picker */}
              <div className="color-palette-group">
                {colorOptions.map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`color-dot ${opt.class} ${color === opt.id ? 'active' : ''}`}
                    onClick={() => setColor(opt.id)}
                    title={opt.label}
                  />
                ))}
              </div>

              {/* Tag selector */}
              <select 
                value={tag} 
                onChange={e => setTag(e.target.value)}
                className="composer-tag-select"
              >
                <option value="General">General</option>
                <option value="Ideas">Ideas</option>
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
                <option value="Code">Code</option>
              </select>
            </div>

            <div className="composer-actions">
              <button type="button" className="btn btn-ghost" onClick={resetForm}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update Note' : 'Save Note'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Controls & Filter Pills */}
      <div className="controls-bar">
        <div className="search-box">
          <Search className="search-icon" />
          <input 
            type="text"
            placeholder="Search notes by keyword..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="tags-pill-list">
          {tags.map(t => (
            <button
              key={t}
              className={`tag-filter-btn ${selectedTag.toLowerCase() === t.toLowerCase() ? 'active' : ''}`}
              onClick={() => setSelectedTag(t.toLowerCase())}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Notes Masonry Grid */}
      <div className="notes-display-area">
        {filteredNotes.length === 0 ? (
          <div className="empty-state">
            <StickyNote className="empty-icon text-emerald-400" />
            <h3>No notes match your filter</h3>
            <p>Jot down your thoughts, snippet libraries, or todo items above.</p>
          </div>
        ) : (
          <>
            {/* Pinned Section */}
            {pinnedNotes.length > 0 && (
              <div className="notes-group-section">
                <div className="section-label">
                  <Pin className="w-4 h-4 text-amber-400" />
                  <span>PINNED NOTES</span>
                </div>
                <div className="notes-masonry-grid">
                  {pinnedNotes.map(note => renderNoteCard(note))}
                </div>
              </div>
            )}

            {/* Other Notes Section */}
            {otherNotes.length > 0 && (
              <div className="notes-group-section">
                {pinnedNotes.length > 0 && (
                  <div className="section-label">
                    <span>OTHER NOTES</span>
                  </div>
                )}
                <div className="notes-masonry-grid">
                  {otherNotes.map(note => renderNoteCard(note))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )

  function renderNoteCard(note) {
    const isCopied = copiedId === note.id

    return (
      <div key={note.id} className={`note-card color-${note.color || 'default'}`}>
        <div className="note-card-header">
          <h3 className="note-card-title">{note.title}</h3>
          <button 
            className={`pin-btn ${note.is_pinned ? 'active' : ''}`}
            onClick={() => onUpdateNote(note.id, { is_pinned: !note.is_pinned })}
            title={note.is_pinned ? 'Unpin' : 'Pin'}
          >
            <Pin className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="note-card-content">{note.content || 'No additional content...'}</p>

        <div className="note-card-footer">
          <div className="note-card-meta">
            <span className="tag-pill">{note.tag || 'General'}</span>
            <span className="note-date-text">
              {new Date(note.created_at || Date.now()).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric'
              })}
            </span>
          </div>

          <div className="note-card-actions">
            <button 
              className="btn-icon" 
              onClick={() => handleCopy(note)}
              title="Copy note"
            >
              {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
            <button 
              className="btn-icon" 
              onClick={() => startEdit(note)}
              title="Edit note"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button 
              className="btn-icon danger" 
              onClick={() => onDeleteNote(note.id)}
              title="Delete note"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    )
  }
}
