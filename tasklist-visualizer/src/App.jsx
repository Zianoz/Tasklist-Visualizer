import { useEffect, useCallback } from 'react'
import { ReactFlowProvider } from '@xyflow/react'

import { TaskProvider, useTask } from './context/TaskContext'
import Header from './components/Header/Header'
import FlowDiagram from './components/FlowDiagram/FlowDiagram'
import TaskEditor from './components/TaskEditor/TaskEditor'
import { GroupsPanel } from './components/Sidebar/GroupsPanel'
import { StatsPanel } from './components/Sidebar/StatsPanel'
import { FiltersPanel } from './components/Sidebar/FiltersPanel'
import { AddTaskModal } from './components/Modals/AddTaskModal'
import { ValidationPanel } from './components/Modals/ValidationPanel'
import ToastContainer from './components/common/Toast'
import { loadFromStorage } from './utils/localStorage'
import './App.css'

function AppInner() {
  const {
    selectedTaskId,
    showAddModal,
    showValidationPanel,
    setTasks,
    undo, redo,
    toast,
  } = useTask()

  // Load from localStorage on mount
  useEffect(() => {
    const { tasks, meta } = loadFromStorage()
    if (tasks && tasks.length > 0) {
      setTasks(tasks)
      toast(`Restored ${tasks.length} tasks from last session`, 'info')
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Global keyboard shortcuts
  const handleKeyDown = useCallback(
    (e) => {
      // Ignore if typing in input/textarea
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return

      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault()
        undo()
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'z'))) {
        e.preventDefault()
        redo()
      }
    },
    [undo, redo]
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  return (
    <div className="app">
      <Header />

      <div className="app__body">
        {/* Left sidebar */}
        <aside className="sidebar">
          <GroupsPanel />
          <FiltersPanel />
          <StatsPanel />
        </aside>

        {/* Main canvas */}
        <main className="app__canvas">
          <ReactFlowProvider>
            <FlowDiagram />
          </ReactFlowProvider>
        </main>

        {/* Right editor panel */}
        {selectedTaskId && <TaskEditor />}
      </div>

      {/* Modals */}
      {showAddModal && <AddTaskModal />}
      {showValidationPanel && <ValidationPanel />}

      {/* Toasts */}
      <ToastContainer />
    </div>
  )
}

export default function App() {
  return (
    <TaskProvider>
      <AppInner />
    </TaskProvider>
  )
}
