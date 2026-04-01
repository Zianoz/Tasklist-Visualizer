// ─── JSON Import ──────────────────────────────────────────────────────────────

/**
 * Parse a File object as JSON and return the task array.
 * Returns { tasks, error }
 */
export async function importJSON(file) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result)
        if (!Array.isArray(parsed)) {
          resolve({ tasks: null, error: 'JSON must be an array of task objects.' })
          return
        }
        if (parsed.length === 0) {
          resolve({ tasks: [], error: null, warning: 'File contains 0 tasks.' })
          return
        }
        // Normalize: ensure every task has a string Task_ID for keying
        const tasks = parsed.map((t, i) => ({
          ...t,
          Task_ID: t.Task_ID !== undefined ? t.Task_ID : i,
        }))
        resolve({ tasks, error: null })
      } catch (err) {
        resolve({ tasks: null, error: `Invalid JSON: ${err.message}` })
      }
    }
    reader.onerror = () => resolve({ tasks: null, error: 'Failed to read file.' })
    reader.readAsText(file)
  })
}

// ─── JSON Export ──────────────────────────────────────────────────────────────

const EXPORT_EXCLUDE_FIELDS = ['Company_ID', 'Key_vault_name', 'Proc_ID', 'id', 'ScheduleId', 'ui_position']

/**
 * Download the task array as a JSON file, removing the 5 specified fields.
 */
export function exportJSON(tasks, filename) {
  const cleaned = tasks.map((task) => {
    const copy = { ...task }
    EXPORT_EXCLUDE_FIELDS.forEach((f) => delete copy[f])
    return copy
  })

  const json = JSON.stringify(cleaned, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename || `tasklist_${Date.now()}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

// ─── Export as PNG ────────────────────────────────────────────────────────────
// PNG export is not available without html-to-image package.
// Install with: npm install html-to-image
export async function exportAsPNG() {
  console.warn('PNG export: install html-to-image package to enable this feature')
}
