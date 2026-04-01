import { useCallback, useRef, useMemo, useEffect } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  SelectionMode,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { TaskNode } from './TaskNode'
import { TerminalNode } from './TerminalNode'
import { CustomEdge, EdgeMarkers } from './CustomEdge'
import { useTaskFlow } from '../../hooks/useTaskFlow'
import { useTask } from '../../context/TaskContext'
import './FlowDiagram.css'

const nodeTypes = {
  taskNode: TaskNode,
  terminalNode: TerminalNode,
}

const edgeTypes = {
  customEdge: CustomEdge,
}

export default function FlowDiagram() {
  const { nodes: contextNodes, edges: contextEdges } = useTaskFlow()
  const { tasks, setSelected, updatePositions, updateTask } = useTask()
  const rfInstance = useRef(null)

  const [nodes, setNodes, onNodesChange] = useNodesState(contextNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(contextEdges)

  // Sync from context when underlying data/structure changes
  useEffect(() => {
    setNodes(contextNodes)
    setEdges(contextEdges)
  }, [contextNodes, contextEdges, setNodes, setEdges])
  const onInit = useCallback((instance) => {
    rfInstance.current = instance
    setTimeout(() => instance.fitView({ padding: 0.15 }), 100)
  }, [])

  const onPaneClick = useCallback(() => {
    setSelected(null)
  }, [setSelected])

  const onNodeDragStop = useCallback((e, node, nodes) => {
    const updates = {}
    nodes.forEach((n) => {
      if (n.type === 'taskNode') updates[n.id] = n.position
    })
    updatePositions(updates)
  }, [updatePositions])

  const onConnect = useCallback((connection) => {
    const { source, sourceHandle, target } = connection
    const task = tasks.find((t) => String(t.Task_ID) === source)
    if (!task) return

    const isTrue = sourceHandle === 'source-true'
    updateTask({ ...task, [isTrue ? 'On_true' : 'On_false']: target })
  }, [tasks, updateTask])

  const onEdgesDelete = useCallback((deletedEdges) => {
    deletedEdges.forEach((edge) => {
      const { source, sourceHandle } = edge
      const task = tasks.find((t) => String(t.Task_ID) === source)
      if (!task) return

      const isTrue = sourceHandle === 'source-true'
      updateTask({ ...task, [isTrue ? 'On_true' : 'On_false']: '-1' })
    })
  }, [tasks, updateTask])

  // Node color for minimap
  const nodeColor = useCallback((node) => {
    if (node.type === 'terminalNode') return '#ef4444'
    const t = node.data?.taskType
    if (t === 'decision') return '#1d4ed8'
    if (t === 'execution') return '#15803d'
    if (t === 'terminal') return '#991b1b'
    return '#6366f1'
  }, [])

  // Empty state
  if (!tasks || tasks.length === 0) {
    return (
      <div className="flow-empty">
        <div className="flow-empty__icon">
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
            <rect x="8" y="20" width="20" height="14" rx="4" stroke="#6366f1" strokeWidth="2"/>
            <rect x="36" y="10" width="20" height="14" rx="4" stroke="#22c55e" strokeWidth="2"/>
            <rect x="36" y="40" width="20" height="14" rx="4" stroke="#ef4444" strokeWidth="2"/>
            <path d="M28 27 L36 17" stroke="#22c55e" strokeWidth="1.5" strokeDasharray="4 2" markerEnd="url(#m)"/>
            <path d="M28 27 L36 47" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="4 2"/>
          </svg>
        </div>
        <h2 className="flow-empty__title">No Tasks Loaded</h2>
        <p className="flow-empty__text">Import a JSON tasklist file to visualize your workflow</p>
        <div className="flow-empty__hint">
          Click <kbd>Import JSON</kbd> in the toolbar above
        </div>
      </div>
    )
  }

  return (
    <div className="flow-container">
      <EdgeMarkers />
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeDragStop={onNodeDragStop}
        onConnect={onConnect}
        onEdgesDelete={onEdgesDelete}
        onInit={onInit}
        onPaneClick={onPaneClick}
        fitView
        fitViewOptions={{ padding: 0.15 }}
        minZoom={0.05}
        maxZoom={2}
        defaultEdgeOptions={{ type: 'customEdge' }}
        proOptions={{ hideAttribution: true }}
        panOnDrag={[1, 2]}
        selectionOnDrag={true}
        selectionMode={SelectionMode.Partial}
        panOnScroll={true}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1}
          color="rgba(255,255,255,0.06)"
        />
        <Controls showInteractive={false} />
        <MiniMap
          nodeColor={nodeColor}
          maskColor="rgba(12,14,20,0.75)"
          style={{ bottom: 80, right: 16 }}
        />
      </ReactFlow>
    </div>
  )
}
