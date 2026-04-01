import dagre from 'dagre'

/**
 * Auto-layout engine: uses dagre to arrange tasks hierarchically.
 * Returns { nodes } for React Flow.
 */

const NODE_WIDTH = 220
const NODE_HEIGHT = 80
const TERMINAL_WIDTH = 100
const TERMINAL_HEIGHT = 44

/**
 * Get task type for coloring
 */
export function getTaskType(task) {
  const trueRef = String(task.On_true)
  const falseRef = String(task.On_false)
  if (trueRef === '-1' || falseRef === '-1') return 'terminal'
  if (trueRef !== falseRef) return 'decision'
  return 'execution'
}

/**
 * Determine entry task: smallest numeric Task_ID
 */
function getEntryId(tasks) {
  const numeric = tasks.map((t) => Number(t.Task_ID)).filter((n) => !isNaN(n))
  if (numeric.length === 0) return null
  return String(Math.min(...numeric))
}

/**
 * Main layout function using dagre.
 */
export function computeLayout(tasks) {
  if (!tasks || tasks.length === 0) return { nodes: [] }

  const entryId = getEntryId(tasks)
  const allIdSet = new Set(tasks.map((t) => String(t.Task_ID)))

  const dagreGraph = new dagre.graphlib.Graph()
  dagreGraph.setDefaultEdgeLabel(() => ({}))
  dagreGraph.setGraph({ rankdir: 'TB', align: 'UL', ranksep: 260, nodesep: 180 })

  tasks.forEach((task) => {
    dagreGraph.setNode(String(task.Task_ID), { width: NODE_WIDTH, height: NODE_HEIGHT })
  })

  tasks.forEach((task) => {
    const srcId = String(task.Task_ID)
    const trueRef = String(task.On_true)
    const falseRef = String(task.On_false)
    if (trueRef !== '-1' && allIdSet.has(trueRef)) dagreGraph.setEdge(srcId, trueRef)
    if (falseRef !== trueRef && falseRef !== '-1' && allIdSet.has(falseRef)) dagreGraph.setEdge(srcId, falseRef)
  })

  dagre.layout(dagreGraph)

  const nodes = tasks.map((task) => {
    const nodeWithPosition = dagreGraph.node(String(task.Task_ID))
    let x = nodeWithPosition.x - NODE_WIDTH / 2
    let y = nodeWithPosition.y - NODE_HEIGHT / 2

    // Apply strict UI coordinates if the user has dragged this block manually
    if (task.ui_position) {
      x = task.ui_position.x
      y = task.ui_position.y
    }

    return {
      id: String(task.Task_ID),
      type: 'taskNode',
      position: { x, y },
      data: {
        task,
        taskType: getTaskType(task),
        isEntry: String(task.Task_ID) === entryId,
        groupName: task.Group || 'Ungrouped',
      },
      draggable: true,
    }
  })

  return { nodes }
}

/**
 * Build React Flow edges from task On_true / On_false fields.
 */
export function computeEdges(tasks, filters = {}) {
  const { hideEndpoints = false, hideTrueBranches = false, hideFalseBranches = false } = filters
  if (!tasks || tasks.length === 0) return []

  const allIdSet = new Set(tasks.map((t) => String(t.Task_ID)))
  const edges = []
  const seen = new Set()

  tasks.forEach((task) => {
    const srcId = String(task.Task_ID)
    const trueRef = String(task.On_true)
    const falseRef = String(task.On_false)

    const addEdge = (targetId, branch) => {
      const edgeId = `${srcId}-${branch}-${targetId}`
      if (seen.has(edgeId)) return
      seen.add(edgeId)
      
      const isTerminal = targetId === '-1'
      
      // Filter logic
      if (isTerminal && hideEndpoints) return
      if (branch === 'true' && hideTrueBranches) return
      if (branch === 'false' && hideFalseBranches) return

      const isMissing = !isTerminal && !allIdSet.has(targetId)
      const isTrue = branch === 'true'

      edges.push({
        id: edgeId,
        source: srcId,
        target: targetId,
        sourceHandle: `source-${branch}`,
        type: 'customEdge',
        data: {
          branch,
          isTerminal,
          isMissing,
          label: isTrue ? 'True' : 'False',
        },
        animated: false,
      })
    }

    addEdge(trueRef, 'true')
    if (falseRef !== trueRef) {
      addEdge(falseRef, 'false')
    }
  })

  return edges
}

/**
 * Build a single global terminal node for -1 references.
 */
export function computeTerminalNodes(tasks, layoutNodes) {
  if (!tasks || tasks.length === 0) return []

  const hasTerminal = tasks.some(
    (t) => String(t.On_true) === '-1' || String(t.On_false) === '-1'
  )

  if (!hasTerminal) return []

  // Place it at the bottom below all other nodes
  let avgX = 0
  let maxY = 0
  if (layoutNodes && layoutNodes.length > 0) {
    maxY = Math.max(...layoutNodes.map((n) => n.position.y))
    const sumX = layoutNodes.reduce((acc, n) => acc + n.position.x, 0)
    avgX = sumX / layoutNodes.length
  }

  return [
    {
      id: '-1',
      type: 'terminalNode',
      position: { x: avgX - 50, y: maxY + 250 },
      data: { label: 'END', branch: null },
      draggable: true,
    },
  ]
}

export { NODE_WIDTH, NODE_HEIGHT, TERMINAL_WIDTH, TERMINAL_HEIGHT }
