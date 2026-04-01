import { useState, useCallback } from 'react'
import { X, Plus } from 'lucide-react'
import { useTask } from '../../context/TaskContext'
import './Modals.css'

const DEFAULT_FIELDS = {
  Task_ID: '',
  Group: '',
  Title: '',
  Command: '',
  Input_path: '@global_path',
  Input_folder: '',
  Input_files: '',
  Output_folder: 'Output',
  On_true: '',
  On_false: '',
  OverrideTypeString: 'None',
  OverrideType: 0,
}

export function AddTaskModal() {
  const { tasks, addTask, toggleAddModal, toast } = useTask()
  const [form, setForm] = useState({ ...DEFAULT_FIELDS })
  const [errors, setErrors] = useState({})

  const allGroups = [...new Set(tasks.map((t) => t.Group).filter(Boolean))]

  const validate = () => {
    const errs = {}
    if (!form.Task_ID && form.Task_ID !== 0) errs.Task_ID = 'Required'
    else if (tasks.some((t) => String(t.Task_ID) === String(form.Task_ID))) {
      errs.Task_ID = `Task_ID ${form.Task_ID} already exists`
    }
    if (!form.Title.trim()) errs.Title = 'Required'
    if (!form.On_true.trim()) errs.On_true = 'Required'
    if (!form.On_false.trim()) errs.On_false = 'Required'
    return errs
  }

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleSubmit = useCallback(() => {
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    const newTask = {
      ...form,
      Task_ID: isNaN(Number(form.Task_ID)) ? form.Task_ID : Number(form.Task_ID),
      OverrideType: Number(form.OverrideType) || 0,
    }
    addTask(newTask)
    toast(`Task #${newTask.Task_ID} added`, 'success')
    toggleAddModal()
  }, [form, tasks, addTask, toggleAddModal, toast])

  const FIELD_CONFIGS = [
    { key: 'Task_ID', label: 'Task ID *', type: 'number', placeholder: 'e.g. 200' },
    { key: 'Group', label: 'Group', type: 'text', placeholder: 'e.g. 1. Initiering', datalist: allGroups },
    { key: 'Title', label: 'Title *', type: 'text', placeholder: 'Descriptive task name' },
    { key: 'Command', label: 'Command', type: 'text', placeholder: 'e.g. CheckValueInJson' },
    { key: 'Input_path', label: 'Input Path', type: 'text' },
    { key: 'Input_folder', label: 'Input Folder', type: 'text' },
    { key: 'Input_files', label: 'Input Files', type: 'text' },
    { key: 'Output_folder', label: 'Output Folder', type: 'text' },
    { key: 'On_true', label: 'On True *', type: 'text', placeholder: 'Task_ID or -1' },
    { key: 'On_false', label: 'On False *', type: 'text', placeholder: 'Task_ID or -1' },
    { key: 'OverrideTypeString', label: 'Override Type String', type: 'text' },
    { key: 'OverrideType', label: 'Override Type', type: 'number' },
  ]

  return (
    <div className="modal-overlay animate-fade-in" onClick={toggleAddModal}>
      <div className="modal animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <div className="modal__header-icon">
            <Plus size={18} />
          </div>
          <div>
            <h2 className="modal__title">Add New Task</h2>
            <p className="modal__subtitle">Create a new task in the workflow</p>
          </div>
          <button id="btn-close-add-modal" className="btn btn-icon btn-ghost modal__close" onClick={toggleAddModal}>
            <X size={16} />
          </button>
        </div>

        <div className="modal__body">
          <div className="modal-form">
            {FIELD_CONFIGS.map(({ key, label, type, placeholder, datalist }) => (
              <div key={key} className="modal-form__field">
                <label className="modal-form__label">{label}</label>
                <input
                  id={`add-task-${key}`}
                  className={`input-field ${errors[key] ? 'input-field--error' : ''}`}
                  type={type}
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={(e) => handleChange(key, e.target.value)}
                  list={datalist ? `dl-${key}` : undefined}
                />
                {datalist && (
                  <datalist id={`dl-${key}`}>
                    {datalist.map((v) => <option key={v} value={v} />)}
                  </datalist>
                )}
                {errors[key] && <span className="modal-form__error">{errors[key]}</span>}
              </div>
            ))}
          </div>
        </div>

        <div className="modal__footer">
          <button className="btn btn-ghost" onClick={toggleAddModal}>Cancel</button>
          <button id="btn-confirm-add-task" className="btn btn-primary" onClick={handleSubmit}>
            <Plus size={14} /> Add Task
          </button>
        </div>
      </div>
    </div>
  )
}
