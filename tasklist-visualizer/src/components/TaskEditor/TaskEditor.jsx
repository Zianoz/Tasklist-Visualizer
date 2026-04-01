import { useState, useEffect, useCallback } from 'react'
import { X, Trash2, Save, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react'
import { useTask } from '../../context/TaskContext'
import './TaskEditor.css'

export default function TaskEditor() {
  const { tasks, selectedTaskId, updateTask, deleteTask, setSelected, toast } = useTask()

  const [formData, setFormData] = useState(null)
  const [originalData, setOriginalData] = useState(null)
  const [showDelete, setShowDelete] = useState(false)
  const [changedFields, setChangedFields] = useState(new Set())

  // Sync form when selectedTask changes
  useEffect(() => {
    if (!selectedTaskId) { setFormData(null); return }
    const task = tasks.find((t) => String(t.Task_ID) === String(selectedTaskId))
    if (!task) { setFormData(null); return }
    setFormData({ ...task })
    setOriginalData({ ...task })
    setChangedFields(new Set())
    setShowDelete(false)
  }, [selectedTaskId, tasks])

  const handleChange = useCallback((key, value) => {
    setFormData((prev) => {
      const updated = { ...prev, [key]: value }
      const changed = new Set(changedFields)
      if (String(value) !== String(originalData?.[key] ?? '')) {
        changed.add(key)
      } else {
        changed.delete(key)
      }
      setChangedFields(changed)
      return updated
    })
  }, [changedFields, originalData])

  const handleSave = useCallback(() => {
    if (!formData) return
    // Coerce numeric fields
    const saved = { ...formData }
    if (saved.Task_ID !== undefined) saved.Task_ID = isNaN(Number(saved.Task_ID)) ? saved.Task_ID : Number(saved.Task_ID)
    if (saved.OverrideType !== undefined) saved.OverrideType = isNaN(Number(saved.OverrideType)) ? saved.OverrideType : Number(saved.OverrideType)
    updateTask(saved)
    setOriginalData(saved)
    setChangedFields(new Set())
    toast('Task saved', 'success')
  }, [formData, updateTask, toast])

  const handleDelete = useCallback(() => {
    if (!formData) return
    deleteTask(String(formData.Task_ID))
    setSelected(null)
    toast(`Task #${formData.Task_ID} deleted`, 'info')
  }, [formData, deleteTask, setSelected, toast])

  const handleClose = useCallback(() => setSelected(null), [setSelected])

  if (!formData || !selectedTaskId) return null

  // Detect tasks that reference this one
  const referencedBy = tasks.filter(
    (t) =>
      String(t.Task_ID) !== String(formData.Task_ID) &&
      (String(t.On_true) === String(formData.Task_ID) || String(t.On_false) === String(formData.Task_ID))
  )

  // Field order: important ones first
  const PRIORITY_FIELDS = ['Task_ID', 'Group', 'Title', 'Command', 'On_true', 'On_false']
  const allKeys = Object.keys(formData)
  const orderedKeys = [
    ...PRIORITY_FIELDS.filter((k) => allKeys.includes(k)),
    ...allKeys.filter((k) => !PRIORITY_FIELDS.includes(k)),
  ]

  const isNumericField = (key) => ['Task_ID', 'OverrideType'].includes(key)
  const isReadOnlyField = (key) => key === 'Task_ID'

  return (
    <div className="task-editor animate-slide-right">
      {/* Header */}
      <div className="task-editor__header">
        <div className="task-editor__header-info">
          <span className="task-editor__id">Task #{formData.Task_ID}</span>
          {changedFields.size > 0 && (
            <span className="task-editor__unsaved-badge">● {changedFields.size} unsaved</span>
          )}
        </div>
        <button id="btn-close-editor" className="btn btn-icon btn-ghost" onClick={handleClose} title="Close (Esc)">
          <X size={16} />
        </button>
      </div>

      {/* Title */}
      <div className="task-editor__task-title">{formData.Title || 'Untitled Task'}</div>

      {/* Referenced by info */}
      {referencedBy.length > 0 && (
        <div className="task-editor__referenced-by">
          <span>Referenced by:</span>
          {referencedBy.map((t) => (
            <button
              key={t.Task_ID}
              className="task-editor__ref-chip"
              onClick={() => setSelected(String(t.Task_ID))}
            >
              #{t.Task_ID}
            </button>
          ))}
        </div>
      )}

      {/* Fields */}
      <div className="task-editor__fields">
        {orderedKeys.map((key) => {
          const isChanged = changedFields.has(key)
          const readOnly = isReadOnlyField(key)
          return (
            <div key={key} className={`task-editor__field ${isChanged ? 'task-editor__field--changed' : ''}`}>
              <label className="task-editor__label">
                {key}
                {isChanged && <span className="task-editor__changed-dot" title="Changed" />}
              </label>
              {key === 'Group' ? (
                <input
                  className="input-field task-editor__input"
                  value={formData[key] ?? ''}
                  onChange={(e) => handleChange(key, e.target.value)}
                  list="group-suggestions"
                />
              ) : (
                <input
                  className="input-field task-editor__input"
                  type={isNumericField(key) ? 'number' : 'text'}
                  value={formData[key] ?? ''}
                  readOnly={readOnly}
                  onChange={(e) => !readOnly && handleChange(key, e.target.value)}
                  style={readOnly ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
                />
              )}
            </div>
          )
        })}

        {/* Add new field */}
        <AddFieldRow formData={formData} onChange={handleChange} />
      </div>

      {/* Group datalist */}
      <datalist id="group-suggestions">
        {[...new Set(tasks.map((t) => t.Group).filter(Boolean))].map((g) => (
          <option key={g} value={g} />
        ))}
      </datalist>

      {/* Actions */}
      <div className="task-editor__actions">
        <button
          id="btn-save-task"
          className="btn btn-primary"
          onClick={handleSave}
          disabled={changedFields.size === 0}
        >
          <Save size={14} /> Save Changes
        </button>
        <button
          id="btn-cancel-task"
          className="btn btn-ghost"
          onClick={() => {
            setFormData({ ...originalData })
            setChangedFields(new Set())
          }}
          disabled={changedFields.size === 0}
        >
          Cancel
        </button>
        <button
          id="btn-delete-task"
          className="btn btn-danger"
          style={{ marginLeft: 'auto' }}
          onClick={() => setShowDelete(true)}
          title="Delete this task"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Delete confirm inline */}
      {showDelete && (
        <div className="task-editor__delete-confirm animate-fade-in">
          <AlertCircle size={16} className="task-editor__delete-icon" />
          <p>Delete Task #{formData.Task_ID}?{referencedBy.length > 0 && ` ${referencedBy.length} task(s) reference it.`}</p>
          <div className="task-editor__delete-btns">
            <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowDelete(false)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  )
}

function AddFieldRow({ formData, onChange }) {
  const [open, setOpen] = useState(false)
  const [newKey, setNewKey] = useState('')
  const [newVal, setNewVal] = useState('')

  const handleAdd = () => {
    if (!newKey.trim() || newKey in formData) return
    onChange(newKey.trim(), newVal)
    setNewKey('')
    setNewVal('')
    setOpen(false)
  }

  return (
    <div className="task-editor__add-field">
      <button className="task-editor__add-field-btn" onClick={() => setOpen((o) => !o)}>
        {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        Add custom field
      </button>
      {open && (
        <div className="task-editor__add-field-row animate-fade-in">
          <input
            className="input-field"
            placeholder="Field name"
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
            style={{ flex: 1 }}
          />
          <input
            className="input-field"
            placeholder="Value"
            value={newVal}
            onChange={(e) => setNewVal(e.target.value)}
            style={{ flex: 1 }}
          />
          <button className="btn btn-primary btn-sm" onClick={handleAdd}>Add</button>
        </div>
      )}
    </div>
  )
}
