import { useMemo } from 'react'
import { useTask } from '../context/TaskContext'
import { computeLayout, computeEdges, computeTerminalNodes } from '../utils/layoutEngine'

/**
 * Converts the task array into React Flow nodes + edges.
 * Filters by activeGroups and highlights search matches.
 */
export function useTaskFlow() {
  const { tasks, activeGroups, searchQuery, selectedTaskId, tasksWithIssues, hideEndpoints, hideTrueBranches, hideFalseBranches } = useTask()

  return useMemo(() => {
    if (!tasks || tasks.length === 0) return { nodes: [], edges: [] }

    // Filter by active groups
    const visibleTasks = tasks.filter((t) => {
      const g = t.Group || 'Ungrouped'
      return activeGroups.has(g)
    })

    // Compute layout
    const { nodes: taskNodes } = computeLayout(visibleTasks)
    const terminalNodes = hideEndpoints ? [] : computeTerminalNodes(visibleTasks, taskNodes)
    const edges = computeEdges(visibleTasks, { hideEndpoints, hideTrueBranches, hideFalseBranches })

    // Search matching
    const query = searchQuery.toLowerCase().trim()
    const matchingIds = query
      ? new Set(
          visibleTasks
            .filter((t) =>
              String(t.Task_ID).toLowerCase().includes(query) ||
              (t.Title || '').toLowerCase().includes(query) ||
              (t.Group || '').toLowerCase().includes(query) ||
              (t.Command || '').toLowerCase().includes(query)
            )
            .map((t) => String(t.Task_ID))
        )
      : null

    // Path focus mode tracing
    let focusedNodeIds = null
    let focusedEdgeIds = null

    if (selectedTaskId) {
      focusedNodeIds = new Set([String(selectedTaskId)])
      focusedEdgeIds = new Set()

      const forwardAdj = new Map()
      const backwardAdj = new Map()
      
      edges.forEach(e => {
        if (!forwardAdj.has(e.source)) forwardAdj.set(e.source, [])
        forwardAdj.get(e.source).push(e)

        if (!backwardAdj.has(e.target)) backwardAdj.set(e.target, [])
        backwardAdj.get(e.target).push(e)
      })

      // Downstream
      let queue = [String(selectedTaskId)]
      while (queue.length > 0) {
        const curr = queue.shift()
        const outEdges = forwardAdj.get(curr) || []
        outEdges.forEach(edge => {
          focusedEdgeIds.add(edge.id)
          if (!focusedNodeIds.has(edge.target)) {
            focusedNodeIds.add(edge.target)
            queue.push(edge.target)
          }
        })
      }

      // Upstream
      queue = [String(selectedTaskId)]
      while (queue.length > 0) {
        const curr = queue.shift()
        const inEdges = backwardAdj.get(curr) || []
        inEdges.forEach(edge => {
          focusedEdgeIds.add(edge.id)
          if (!focusedNodeIds.has(edge.source)) {
            focusedNodeIds.add(edge.source)
            queue.push(edge.source)
          }
        })
      }
    }

    // Enrich nodes with selection/search/issue state
    const enrichedNodes = taskNodes.map((n) => {
      const isSearchDimX = matchingIds ? !matchingIds.has(n.id) : false
      const isFocusDimX = focusedNodeIds ? !focusedNodeIds.has(n.id) : false

      return {
        ...n,
        data: {
          ...n.data,
          isSelected: n.id === selectedTaskId,
          isSearchMatch: matchingIds ? matchingIds.has(n.id) : false,
          isSearchDimmed: isSearchDimX || isFocusDimX,
          hasIssue: tasksWithIssues.has(n.id),
        },
      }
    })

    const enrichedTerminals = terminalNodes.map((n) => {
      const isFocusDimX = focusedNodeIds ? !focusedNodeIds.has(n.id) : false
      return {
        ...n,
        data: {
          ...n.data,
          isSearchDimmed: isFocusDimX,
        }
      }
    })

    const enrichedEdges = edges.map(e => {
      const isFocused = focusedEdgeIds ? focusedEdgeIds.has(e.id) : true
      return {
        ...e,
        animated: focusedEdgeIds && isFocused,
        style: {
          ...e.style,
          opacity: (focusedEdgeIds && !isFocused) ? 0.04 : 1,
        }
      }
    })

    return {
      nodes: [...enrichedNodes, ...enrichedTerminals],
      edges: enrichedEdges,
    }
  }, [tasks, activeGroups, searchQuery, selectedTaskId, tasksWithIssues, hideEndpoints, hideTrueBranches, hideFalseBranches])
}
