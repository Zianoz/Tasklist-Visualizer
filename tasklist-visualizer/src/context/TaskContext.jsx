import { createContext, useContext, useReducer, useCallback } from 'react'
import { validateTasks, getTasksWithIssues } from '../utils/validation'
import { saveToStorage } from '../utils/localStorage'

// ─── State Shape ──────────────────────────────────────────────────────────────
const initialState = {
  tasks: [],
  selectedTaskId: null,
  searchQuery: '',
  activeGroups: new Set(),     
  isDirty: false,
  lastSaved: null,
  validationIssues: [],
  tasksWithIssues: new Set(),
  showValidationPanel: false,
  showAddModal: false,
  toasts: [],
  historyStack: [],            
  redoStack: [],
  hideEndpoints: false,
  hideTrueBranches: false,
  hideFalseBranches: false,
}

// ─── Reducer ──────────────────────────────────────────────────────────────────
function taskReducer(state, action) {
  switch (action.type) {

    case 'SET_TASKS': {
      const tasks = action.payload
      const issues = validateTasks(tasks)
      const groups = new Set(tasks.map((t) => t.Group || 'Ungrouped'))
      return {
        ...state,
        tasks,
        activeGroups: groups,
        validationIssues: issues,
        tasksWithIssues: getTasksWithIssues(issues),
        isDirty: false,
        selectedTaskId: null,
        historyStack: [],
        redoStack: [],
      }
    }

    case 'ADD_TASK': {
      const newTask = action.payload
      const tasks = [...state.tasks, newTask]
      const issues = validateTasks(tasks)
      const activeGroups = new Set([...state.activeGroups, newTask.Group || 'Ungrouped'])
      return {
        ...state,
        tasks,
        activeGroups,
        validationIssues: issues,
        tasksWithIssues: getTasksWithIssues(issues),
        isDirty: true,
        historyStack: [...state.historyStack, state.tasks],
        redoStack: [],
      }
    }

    case 'UPDATE_TASK': {
      const updated = action.payload
      const tasks = state.tasks.map((t) =>
        String(t.Task_ID) === String(updated.Task_ID) ? updated : t
      )
      const issues = validateTasks(tasks)
      const activeGroups = new Set([...state.activeGroups, updated.Group || 'Ungrouped'])
      return {
        ...state,
        tasks,
        activeGroups,
        validationIssues: issues,
        tasksWithIssues: getTasksWithIssues(issues),
        isDirty: true,
        historyStack: [...state.historyStack, state.tasks],
        redoStack: [],
      }
    }

    case 'DELETE_TASK': {
      const id = String(action.payload)
      const tasks = state.tasks.filter((t) => String(t.Task_ID) !== id)
      const issues = validateTasks(tasks)
      return {
        ...state,
        tasks,
        validationIssues: issues,
        tasksWithIssues: getTasksWithIssues(issues),
        isDirty: true,
        selectedTaskId: state.selectedTaskId === id ? null : state.selectedTaskId,
        historyStack: [...state.historyStack, state.tasks],
        redoStack: [],
      }
    }

    case 'SET_SELECTED':
      return { ...state, selectedTaskId: action.payload }

    case 'SET_SEARCH':
      return { ...state, searchQuery: action.payload }

    case 'TOGGLE_GROUP': {
      const groups = new Set(state.activeGroups)
      if (groups.has(action.payload)) {
        groups.delete(action.payload)
      } else {
        groups.add(action.payload)
      }
      return { ...state, activeGroups: groups }
    }

    case 'SET_ALL_GROUPS': {
      const allGroups = new Set(state.tasks.map((t) => t.Group || 'Ungrouped'))
      return { ...state, activeGroups: action.payload ? allGroups : new Set() }
    }

    case 'MARK_SAVED': {
      return { ...state, isDirty: false, lastSaved: action.payload }
    }

    case 'TOGGLE_VALIDATION_PANEL':
      return { ...state, showValidationPanel: !state.showValidationPanel }

    case 'TOGGLE_ADD_MODAL':
      return { ...state, showAddModal: !state.showAddModal }

    case 'ADD_TOAST': {
      const toast = { id: Date.now(), ...action.payload }
      return { ...state, toasts: [...state.toasts, toast] }
    }

    case 'REMOVE_TOAST': {
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.payload) }
    }

    case 'UNDO': {
      if (state.historyStack.length === 0) return state
      const prev = state.historyStack[state.historyStack.length - 1]
      const issues = validateTasks(prev)
      return {
        ...state,
        tasks: prev,
        validationIssues: issues,
        tasksWithIssues: getTasksWithIssues(issues),
        historyStack: state.historyStack.slice(0, -1),
        redoStack: [...state.redoStack, state.tasks],
        isDirty: true,
      }
    }

    case 'REDO': {
      if (state.redoStack.length === 0) return state
      const next = state.redoStack[state.redoStack.length - 1]
      const issues = validateTasks(next)
      return {
        ...state,
        tasks: next,
        validationIssues: issues,
        tasksWithIssues: getTasksWithIssues(issues),
        redoStack: state.redoStack.slice(0, -1),
        historyStack: [...state.historyStack, state.tasks],
        isDirty: true,
      }
    }

    case 'UPDATE_POSITIONS': {
      const updates = action.payload
      let changed = false
      const tasks = state.tasks.map((t) => {
        const pos = updates[String(t.Task_ID)]
        if (pos && (!t.ui_position || t.ui_position.x !== pos.x || t.ui_position.y !== pos.y)) {
          changed = true
          return { ...t, ui_position: pos }
        }
        return t
      })
      if (!changed) return state
      return { ...state, tasks, isDirty: true }
    }

    case 'AUTO_LAYOUT': {
      const tasks = state.tasks.map((t) => {
        const copy = { ...t }
        delete copy.ui_position
        return copy
      })
      return {
        ...state,
        tasks,
        isDirty: true,
        historyStack: [...state.historyStack, state.tasks],
        redoStack: [],
      }
    }

    case 'TOGGLE_HIDE_ENDPOINTS':
      return { ...state, hideEndpoints: !state.hideEndpoints }

    case 'TOGGLE_HIDE_TRUE_BRANCHES':
      return { ...state, hideTrueBranches: !state.hideTrueBranches }

    case 'TOGGLE_HIDE_FALSE_BRANCHES':
      return { ...state, hideFalseBranches: !state.hideFalseBranches }

    default:
      return state
  }
}

// ─── Context ───────────────────────────────────────────────────────────────────
const TaskContext = createContext(null)

export function TaskProvider({ children }) {
  const [state, dispatch] = useReducer(taskReducer, initialState)

  const setTasks = useCallback((tasks) => dispatch({ type: 'SET_TASKS', payload: tasks }), [])
  const addTask = useCallback((task) => dispatch({ type: 'ADD_TASK', payload: task }), [])
  const updateTask = useCallback((task) => dispatch({ type: 'UPDATE_TASK', payload: task }), [])
  const deleteTask = useCallback((id) => dispatch({ type: 'DELETE_TASK', payload: id }), [])
  const setSelected = useCallback((id) => dispatch({ type: 'SET_SELECTED', payload: id }), [])
  const setSearch = useCallback((q) => dispatch({ type: 'SET_SEARCH', payload: q }), [])
  const toggleGroup = useCallback((g) => dispatch({ type: 'TOGGLE_GROUP', payload: g }), [])
  const setAllGroups = useCallback((on) => dispatch({ type: 'SET_ALL_GROUPS', payload: on }), [])
  const toggleValidationPanel = useCallback(() => dispatch({ type: 'TOGGLE_VALIDATION_PANEL' }), [])
  const toggleAddModal = useCallback(() => dispatch({ type: 'TOGGLE_ADD_MODAL' }), [])
  const undo = useCallback(() => dispatch({ type: 'UNDO' }), [])
  const redo = useCallback(() => dispatch({ type: 'REDO' }), [])

  const updatePositions = useCallback((updates) => dispatch({ type: 'UPDATE_POSITIONS', payload: updates }), [])
  const autoLayout = useCallback(() => dispatch({ type: 'AUTO_LAYOUT' }), [])

  const toggleHideEndpoints = useCallback(() => dispatch({ type: 'TOGGLE_HIDE_ENDPOINTS' }), [])
  const toggleHideTrueBranches = useCallback(() => dispatch({ type: 'TOGGLE_HIDE_TRUE_BRANCHES' }), [])
  const toggleHideFalseBranches = useCallback(() => dispatch({ type: 'TOGGLE_HIDE_FALSE_BRANCHES' }), [])

  const toast = useCallback((message, type = 'info') => {
    dispatch({ type: 'ADD_TOAST', payload: { message, type } })
  }, [])

  const removeToast = useCallback((id) => {
    dispatch({ type: 'REMOVE_TOAST', payload: id })
  }, [])

  const saveToBrowser = useCallback(() => {
    const meta = saveToStorage(state.tasks)
    if (meta) {
      dispatch({ type: 'MARK_SAVED', payload: meta.savedAt })
      toast('Saved to browser storage', 'success')
    } else {
      toast('Failed to save to browser storage', 'error')
    }
  }, [state.tasks, toast])

  return (
    <TaskContext.Provider
      value={{
        ...state,
        setTasks,
        addTask,
        updateTask,
        deleteTask,
        setSelected,
        setSearch,
        toggleGroup,
        setAllGroups,
        toggleValidationPanel,
        toggleAddModal,
        updatePositions,
        autoLayout,
        toggleHideEndpoints,
        toggleHideTrueBranches,
        toggleHideFalseBranches,
        undo,
        redo,
        toast,
        removeToast,
        saveToBrowser,
      }}
    >
      {children}
    </TaskContext.Provider>
  )
}

export function useTask() {
  const ctx = useContext(TaskContext)
  if (!ctx) throw new Error('useTask must be used inside TaskProvider')
  return ctx
}
