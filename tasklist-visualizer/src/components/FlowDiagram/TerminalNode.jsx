import { memo } from 'react'
import { Handle, Position } from '@xyflow/react'
import './TerminalNode.css'

function TerminalNodeInner() {
  return (
    <div className="terminal-node terminal-node--end">
      <Handle type="target" position={Position.Top} className="terminal-handle" id="target-end" />
      <span className="terminal-node__icon">🏁</span>
      <span className="terminal-node__label">END</span>
    </div>
  )
}

export const TerminalNode = memo(TerminalNodeInner)
