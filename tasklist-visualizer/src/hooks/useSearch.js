import { useMemo } from 'react'
import { useTask } from '../context/TaskContext'

export function useSearch() {
  const { tasks, searchQuery } = useTask()

  const results = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    if (!q) return { matchingIds: new Set(), count: 0 }
    const matching = tasks.filter(
      (t) =>
        String(t.Task_ID).toLowerCase().includes(q) ||
        (t.Title || '').toLowerCase().includes(q) ||
        (t.Group || '').toLowerCase().includes(q) ||
        (t.Command || '').toLowerCase().includes(q)
    )
    return {
      matchingIds: new Set(matching.map((t) => String(t.Task_ID))),
      count: matching.length,
    }
  }, [tasks, searchQuery])

  return results
}
