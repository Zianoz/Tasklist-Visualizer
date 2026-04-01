import { useRef, useCallback } from 'react'
import {
  Upload, Download, Plus, Search, Filter,
  CheckCircle, RotateCcw, RotateCw, Save, AlertTriangle, LayoutGrid,
} from 'lucide-react'
import { useTask } from '../../context/TaskContext'
import { importJSON, exportJSON } from '../../utils/jsonIO'
import './Header.css'

export default function Header() {
  const {
    tasks, isDirty, lastSaved, validationIssues, searchQuery,
    setTasks, setSearch, toggleValidationPanel, toggleAddModal,
    autoLayout, undo, redo, historyStack, redoStack,
    saveToBrowser, toast,
  } = useTask()

  const fileInputRef = useRef(null)

  const handleImport = useCallback(async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const { tasks: loaded, error, warning } = await importJSON(file)
    if (error) {
      toast(error, 'error')
    } else {
      setTasks(loaded)
      toast(`Loaded ${loaded.length} tasks from "${file.name}"`, 'success')
      if (warning) toast(warning, 'warning')
    }
    e.target.value = ''
  }, [setTasks, toast])

  const handleExport = useCallback(() => {
    if (!tasks || tasks.length === 0) {
      toast('No tasks to export', 'warning')
      return
    }
    exportJSON(tasks)
    toast(`Exported ${tasks.length} tasks`, 'success')
  }, [tasks, toast])

  const errorCount = validationIssues.filter((i) => i.type === 'error').length
  const warnCount = validationIssues.filter((i) => i.type === 'warning').length

  const formatSaved = (iso) => {
    if (!iso) return null
    const d = new Date(iso)
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <header className="header">
      {/* Left: Brand */}
      <div className="header__brand">
        <div className="header__logo">
          <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="#6366f1"/>
            <rect x="6" y="9" width="12" height="3" rx="1.5" fill="white"/>
            <rect x="6" y="14.5" width="18" height="3" rx="1.5" fill="white"/>
            <rect x="6" y="20" width="8" height="3" rx="1.5" fill="white"/>
            <circle cx="24" cy="10.5" r="4" fill="#22c55e"/>
          </svg>
        </div>
        <span className="header__title">TaskList <span>Visualizer</span></span>
        {isDirty && <span className="header__dirty-badge">● unsaved</span>}
      </div>

      {/* Center: Search */}
      <div className="header__search-wrap">
        <Search size={14} className="header__search-icon" />
        <input
          id="search-tasks"
          className="header__search"
          type="text"
          placeholder="Search tasks by ID, title, group, command…"
          value={searchQuery}
          onChange={(e) => setSearch(e.target.value)}
        />
        {searchQuery && (
          <button className="header__search-clear" onClick={() => setSearch('')}>✕</button>
        )}
      </div>

      {/* Right: Actions */}
      <div className="header__actions">
        {/* Undo/Redo */}
        <div className="header__action-group">
          <button
            id="btn-undo"
            className="btn btn-ghost btn-icon"
            onClick={undo}
            disabled={historyStack.length === 0}
            title="Undo (Ctrl+Z)"
          >
            <RotateCcw size={15} />
          </button>
          <button
            id="btn-redo"
            className="btn btn-ghost btn-icon"
            onClick={redo}
            disabled={redoStack.length === 0}
            title="Redo (Ctrl+Y)"
          >
            <RotateCw size={15} />
          </button>
        </div>

        <div className="header__divider" />

        {/* Validation */}
        <button
          id="btn-validate"
          className={`btn btn-ghost ${errorCount > 0 ? 'btn-validate--error' : warnCount > 0 ? 'btn-validate--warn' : ''}`}
          onClick={toggleValidationPanel}
          title="Show validation results"
        >
          {errorCount > 0
            ? <AlertTriangle size={14} />
            : <CheckCircle size={14} />}
          <span>
            {errorCount > 0
              ? `${errorCount} error${errorCount > 1 ? 's' : ''}`
              : warnCount > 0
              ? `${warnCount} warning${warnCount > 1 ? 's' : ''}`
              : 'Valid'}
          </span>
        </button>

        <div className="header__divider" />

        {/* Auto Layout */}
        <button
          id="btn-auto-layout"
          className="btn btn-ghost"
          onClick={autoLayout}
          title="Reset to default auto layout"
        >
          <LayoutGrid size={14} /> Auto Layout
        </button>

        {/* Add Task */}
        <button
          id="btn-add-task"
          className="btn btn-ghost"
          onClick={toggleAddModal}
          title="Add new task"
        >
          <Plus size={14} /> Add Task
        </button>

        {/* Save to browser */}
        <button
          id="btn-save-browser"
          className="btn btn-ghost"
          onClick={saveToBrowser}
          title={lastSaved ? `Last saved: ${formatSaved(lastSaved)}` : 'Save to browser storage'}
        >
          <Save size={14} />
          {lastSaved ? formatSaved(lastSaved) : 'Save'}
        </button>

        <div className="header__divider" />

        {/* Import */}
        <button
          id="btn-import"
          className="btn btn-secondary"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload size={14} /> Import JSON
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          style={{ display: 'none' }}
          onChange={handleImport}
        />

        {/* Export */}
        <button
          id="btn-export"
          className="btn btn-primary"
          onClick={handleExport}
          disabled={!tasks || tasks.length === 0}
        >
          <Download size={14} /> Export JSON
        </button>
      </div>
    </header>
  )
}
