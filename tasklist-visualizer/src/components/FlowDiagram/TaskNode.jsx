import { memo, useCallback } from 'react'
import { Handle, Position } from '@xyflow/react'
import { useTask } from '../../context/TaskContext'
import './TaskNode.css'

const TYPE_LABELS = {
  decision: 'Branch',
  execution: 'Step',
  terminal: 'End',
}

function TaskNodeInner({ data }) {
  const { setSelected } = useTask()
  const { task, taskType, isEntry, isSelected, isSearchMatch, isSearchDimmed, hasIssue } = data

  const handleClick = useCallback(() => {
    setSelected(String(task.Task_ID))
  }, [task.Task_ID, setSelected])

  const classes = [
    'task-node',
    `task-node--${taskType}`,
    isEntry && 'task-node--entry',
    isSelected && 'task-node--selected',
    isSearchMatch && 'task-node--match',
    isSearchDimmed && 'task-node--dimmed',
    hasIssue && 'task-node--issue',
  ]
    .filter(Boolean)
    .join(' ')

  // Truncate long strings
  const truncate = (str, len = 22) =>
    str && str.length > len ? str.slice(0, len) + '…' : str || ''

  return (
    <div className={classes} onClick={handleClick} role="button" tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}>

      <Handle type="target" position={Position.Top} className="handle handle--target" />

      {/* Type badge */}
      <div className="task-node__badge">
        {isEntry && <span className="task-node__entry-dot" title="Entry point" />}
        <span className={`task-node__type-label task-node__type-label--${taskType}`}>
          {TYPE_LABELS[taskType]}
        </span>
        {hasIssue && <span className="task-node__warn" title="Has validation issues">⚠</span>}
      </div>

      {/* Task ID */}
      <div className="task-node__id">#{task.Task_ID}</div>

      {/* Title */}
      <div className="task-node__title" title={task.Title}>{truncate(task.Title, 26)}</div>

      {/* Command */}
      {task.Command && (
        <div className="task-node__cmd" title={task.Command}>{truncate(task.Command, 24)}</div>
      )}

      {/* True handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="source-true"
        className="handle handle--true"
        style={{ left: '35%' }}
      />
      {/* False handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="source-false"
        className="handle handle--false"
        style={{ left: '65%' }}
      />
    </div>
  )
}

export const TaskNode = memo(TaskNodeInner)
