const LS_KEY = 'tasklist_visualizer_data'
const LS_META_KEY = 'tasklist_visualizer_meta'

export function saveToStorage(tasks) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(tasks))
    const meta = { savedAt: new Date().toISOString(), count: tasks.length }
    localStorage.setItem(LS_META_KEY, JSON.stringify(meta))
    return meta
  } catch {
    return null
  }
}

export function loadFromStorage() {
  try {
    const raw = localStorage.getItem(LS_KEY)
    const meta = JSON.parse(localStorage.getItem(LS_META_KEY) || 'null')
    if (!raw) return { tasks: null, meta: null }
    return { tasks: JSON.parse(raw), meta }
  } catch {
    return { tasks: null, meta: null }
  }
}

export function clearStorage() {
  localStorage.removeItem(LS_KEY)
  localStorage.removeItem(LS_META_KEY)
}

export function hasStoredData() {
  return !!localStorage.getItem(LS_KEY)
}
