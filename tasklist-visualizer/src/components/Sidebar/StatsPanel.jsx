import { useMemo } from 'react'
import { useTask } from '../../context/TaskContext'
import { getTaskType } from '../../utils/layoutEngine'
import './Sidebar.css'

export function StatsPanel() {
  const { tasks, validationIssues, lastSaved, isDirty, saveToBrowser } = useTask()

  const stats = useMemo(() => {
    if (!tasks || tasks.length === 0) return null

    const allIds = new Set(tasks.map((t) => String(t.Task_ID)))
    const referenced = new Set()
    let branches = 0
    let terminals = 0

    tasks.forEach((t) => {
      const tr = String(t.On_true)
      const fa = String(t.On_false)
      if (tr !== '-1') referenced.add(tr)
      if (fa !== '-1') referenced.add(fa)
      const type = getTaskType(t)
      if (type === 'decision') branches++
      if (tr === '-1' || fa === '-1') terminals++
    })

    const numericIds = tasks.map((t) => Number(t.Task_ID)).filter((n) => !isNaN(n))
    const entryId = numericIds.length > 0 ? String(Math.min(...numericIds)) : null

    const orphans = tasks.filter((t) => {
      const id = String(t.Task_ID)
      return !referenced.has(id) && id !== entryId
    }).length

    const groups = new Set(tasks.map((t) => t.Group || 'Ungrouped'))
    const errors = validationIssues.filter((i) => i.type === 'error').length
    const warnings = validationIssues.filter((i) => i.type === 'warning').length

    return {
      total: tasks.length,
      groups: groups.size,
      branches,
      terminals,
      orphans,
      errors,
      warnings,
    }
  }, [tasks, validationIssues])

  const formatTime = (iso) => {
    if (!iso) return null
    const diff = Date.now() - new Date(iso).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return 'just now'
    if (mins < 60) return `${mins}m ago`
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  if (!stats) return null

  return (
    <div className="sidebar-section stats-panel">
      <div className="sidebar-section__header">
        <span className="sidebar-section__title">Statistics</span>
      </div>

      <div className="stats-grid">
        <StatItem label="Tasks" value={stats.total} color="blue" />
        <StatItem label="Groups" value={stats.groups} color="purple" />
        <StatItem label="Branches" value={stats.branches} color="cyan" />
        <StatItem label="Endpoints" value={stats.terminals} color="red" />
        <StatItem label="Orphaned" value={stats.orphans} color={stats.orphans > 0 ? 'yellow' : 'muted'} />
        <StatItem label="Errors" value={stats.errors} color={stats.errors > 0 ? 'red' : 'muted'} />
      </div>

      <div className="stats-save">
        <span className="stats-save__time">
          {lastSaved
            ? `Saved ${formatTime(lastSaved)}`
            : isDirty
            ? 'Unsaved changes'
            : 'Not saved'}
        </span>
        <button className="btn btn-ghost btn-sm" onClick={saveToBrowser}>
          Save
        </button>
      </div>
    </div>
  )
}

function StatItem({ label, value, color }) {
  const colorMap = {
    blue: 'var(--accent-blue-light)',
    green: 'var(--accent-green-light)',
    red: 'var(--accent-red-light)',
    yellow: 'var(--accent-yellow-light)',
    purple: 'var(--accent-purple)',
    cyan: 'var(--accent-cyan)',
    muted: 'var(--text-muted)',
  }
  return (
    <div className="stat-item">
      <span className="stat-item__value" style={{ color: colorMap[color] || colorMap.muted }}>
        {value}
      </span>
      <span className="stat-item__label">{label}</span>
    </div>
  )
}
