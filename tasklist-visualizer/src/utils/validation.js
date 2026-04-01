/**
 * Validate the task list and return an array of validation issues.
 */
export function validateTasks(tasks) {
  const issues = []
  if (!tasks || tasks.length === 0) return issues

  const idSet = new Set()
  const idToTask = new Map()

  // Build ID map; detect duplicates
  tasks.forEach((task) => {
    const id = String(task.Task_ID)
    if (idSet.has(id)) {
      issues.push({
        type: 'error',
        code: 'DUPLICATE_ID',
        taskId: id,
        message: `Duplicate Task_ID: ${id}`,
      })
    }
    idSet.add(id)
    idToTask.set(id, task)
  })

  // Required fields
  const requiredFields = ['Task_ID', 'Group', 'Title', 'On_true', 'On_false']

  tasks.forEach((task) => {
    const id = String(task.Task_ID)

    requiredFields.forEach((field) => {
      if (task[field] === undefined || task[field] === null || task[field] === '') {
        issues.push({
          type: 'error',
          code: 'MISSING_FIELD',
          taskId: id,
          message: `Task ${id}: missing required field "${field}"`,
        })
      }
    })

    // Check On_true reference
    const trueRef = String(task.On_true)
    if (trueRef !== '-1' && !idToTask.has(trueRef)) {
      issues.push({
        type: 'warning',
        code: 'MISSING_REFERENCE',
        taskId: id,
        field: 'On_true',
        refId: trueRef,
        message: `Task ${id}: On_true references non-existent Task_ID "${trueRef}"`,
      })
    }

    // Check On_false reference
    const falseRef = String(task.On_false)
    if (falseRef !== '-1' && !idToTask.has(falseRef)) {
      issues.push({
        type: 'warning',
        code: 'MISSING_REFERENCE',
        taskId: id,
        field: 'On_false',
        refId: falseRef,
        message: `Task ${id}: On_false references non-existent Task_ID "${falseRef}"`,
      })
    }
  })

  // Circular reference detection via DFS
  const visited = new Set()
  const stack = new Set()

  function dfs(id) {
    if (stack.has(id)) {
      issues.push({
        type: 'error',
        code: 'CIRCULAR_REFERENCE',
        taskId: id,
        message: `Circular reference detected involving Task_ID "${id}"`,
      })
      return
    }
    if (visited.has(id)) return
    visited.add(id)
    stack.add(id)

    const task = idToTask.get(id)
    if (!task) { stack.delete(id); return }

    const trueRef = String(task.On_true)
    const falseRef = String(task.On_false)
    if (trueRef !== '-1' && idToTask.has(trueRef)) dfs(trueRef)
    if (falseRef !== '-1' && falseRef !== trueRef && idToTask.has(falseRef)) dfs(falseRef)

    stack.delete(id)
  }

  tasks.forEach((t) => dfs(String(t.Task_ID)))

  // Orphaned tasks (not referenced by any other task, and not the entry)
  const referenced = new Set()
  tasks.forEach((task) => {
    const trueRef = String(task.On_true)
    const falseRef = String(task.On_false)
    if (trueRef !== '-1') referenced.add(trueRef)
    if (falseRef !== '-1') referenced.add(falseRef)
  })

  // Entry point: smallest Task_ID (numeric)
  const numericIds = tasks
    .map((t) => Number(t.Task_ID))
    .filter((n) => !isNaN(n))
  const entryId = numericIds.length > 0 ? String(Math.min(...numericIds)) : null

  tasks.forEach((task) => {
    const id = String(task.Task_ID)
    if (!referenced.has(id) && id !== entryId) {
      issues.push({
        type: 'info',
        code: 'ORPHANED_TASK',
        taskId: id,
        message: `Task ${id} ("${task.Title || ''}") is not referenced by any other task`,
      })
    }
  })

  return issues
}

/**
 * Returns set of Task_IDs that have any validation issues.
 */
export function getTasksWithIssues(issues) {
  return new Set(issues.map((i) => String(i.taskId)))
}
