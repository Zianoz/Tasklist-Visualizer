import { useTask } from '../../context/TaskContext'
import './Sidebar.css'

const GROUP_COLORS = [
  '#6366f1', '#22c55e', '#ef4444', '#f59e0b',
  '#a855f7', '#06b6d4', '#ec4899', '#84cc16',
]

export function GroupsPanel() {
  const { tasks, activeGroups, toggleGroup, setAllGroups } = useTask()

  const allGroups = [...new Set(tasks.map((t) => t.Group || 'Ungrouped'))]
  const allOn = allGroups.every((g) => activeGroups.has(g))

  if (tasks.length === 0) return null

  return (
    <div className="sidebar-section">
      <div className="sidebar-section__header">
        <span className="sidebar-section__title">Groups</span>
        <button
          className="sidebar-section__toggle-all"
          onClick={() => setAllGroups(!allOn)}
        >
          {allOn ? 'Hide all' : 'Show all'}
        </button>
      </div>
      <div className="groups-list">
        {allGroups.map((group, idx) => {
          const color = GROUP_COLORS[idx % GROUP_COLORS.length]
          const isActive = activeGroups.has(group)
          const count = tasks.filter((t) => (t.Group || 'Ungrouped') === group).length
          return (
            <button
              key={group}
              className={`group-item ${isActive ? 'group-item--active' : 'group-item--inactive'}`}
              onClick={() => toggleGroup(group)}
              title={group}
            >
              <span
                className="group-item__dot"
                style={{ background: isActive ? color : 'var(--border-default)' }}
              />
              <span className="group-item__name">{group}</span>
              <span className="group-item__count">{count}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
