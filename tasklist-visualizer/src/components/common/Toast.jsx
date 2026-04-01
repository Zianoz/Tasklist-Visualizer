import { useEffect, useCallback } from 'react'
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from 'lucide-react'
import { useTask } from '../../context/TaskContext'
import './Toast.css'

const ICONS = {
  success: CheckCircle,
  error:   AlertCircle,
  warning: AlertTriangle,
  info:    Info,
}

const COLORS = {
  success: 'var(--accent-green)',
  error:   'var(--accent-red)',
  warning: 'var(--accent-yellow)',
  info:    'var(--accent-blue-light)',
}

function ToastItem({ toast, onRemove }) {
  const Icon = ICONS[toast.type] || Info
  const color = COLORS[toast.type] || COLORS.info

  useEffect(() => {
    const timer = setTimeout(() => onRemove(toast.id), 4000)
    return () => clearTimeout(timer)
  }, [toast.id, onRemove])

  return (
    <div className={`toast toast--${toast.type} animate-slide-up`}>
      <Icon size={15} style={{ color, flexShrink: 0 }} />
      <span className="toast__message">{toast.message}</span>
      <button className="toast__close" onClick={() => onRemove(toast.id)}>
        <X size={13} />
      </button>
      <div
        className="toast__progress"
        style={{ background: color }}
      />
    </div>
  )
}

export default function ToastContainer() {
  const { toasts, removeToast } = useTask()
  const handleRemove = useCallback((id) => removeToast(id), [removeToast])

  if (toasts.length === 0) return null

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onRemove={handleRemove} />
      ))}
    </div>
  )
}
