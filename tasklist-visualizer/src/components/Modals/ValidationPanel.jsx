import { X, AlertCircle, AlertTriangle, Info, CheckCircle } from 'lucide-react'
import { useTask } from '../../context/TaskContext'
import './Modals.css'

const TYPE_CONFIG = {
  error:   { icon: AlertCircle,   color: 'var(--accent-red-light)',    bg: 'var(--accent-red-dim)',    label: 'Error' },
  warning: { icon: AlertTriangle, color: 'var(--accent-yellow-light)', bg: 'var(--accent-yellow-dim)', label: 'Warning' },
  info:    { icon: Info,          color: 'var(--accent-blue-light)',   bg: 'var(--accent-blue-dim)',   label: 'Info' },
}

export function ValidationPanel() {
  const { validationIssues, toggleValidationPanel, setSelected } = useTask()

  const errors   = validationIssues.filter((i) => i.type === 'error')
  const warnings = validationIssues.filter((i) => i.type === 'warning')
  const infos    = validationIssues.filter((i) => i.type === 'info')

  const handleJumpTo = (taskId) => {
    setSelected(String(taskId))
    toggleValidationPanel()
  }

  return (
    <div className="modal-overlay animate-fade-in" onClick={toggleValidationPanel}>
      <div className="modal modal--validation animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <div className="modal__header-icon modal__header-icon--warn">
            <AlertCircle size={18} />
          </div>
          <div>
            <h2 className="modal__title">Validation Results</h2>
            <p className="modal__subtitle">
              {validationIssues.length === 0
                ? 'All checks passed ✓'
                : `${errors.length} error(s), ${warnings.length} warning(s), ${infos.length} info(s)`}
            </p>
          </div>
          <button id="btn-close-validation" className="btn btn-icon btn-ghost modal__close" onClick={toggleValidationPanel}>
            <X size={16} />
          </button>
        </div>

        <div className="modal__body">
          {validationIssues.length === 0 ? (
            <div className="validation-empty">
              <CheckCircle size={40} color="var(--accent-green)" />
              <p>No issues found. Your tasklist is valid!</p>
            </div>
          ) : (
            <div className="validation-list">
              {[...errors, ...warnings, ...infos].map((issue, idx) => {
                const cfg = TYPE_CONFIG[issue.type] || TYPE_CONFIG.info
                const Icon = cfg.icon
                return (
                  <div
                    key={idx}
                    className="validation-item"
                    style={{ borderLeft: `3px solid ${cfg.color}`, background: cfg.bg }}
                  >
                    <Icon size={14} style={{ color: cfg.color, flexShrink: 0, marginTop: 1 }} />
                    <div className="validation-item__content">
                      <div className="validation-item__msg">{issue.message}</div>
                      {issue.code && (
                        <span className="validation-item__code">{issue.code}</span>
                      )}
                    </div>
                    {issue.taskId && (
                      <button
                        className="btn btn-ghost btn-sm validation-item__jump"
                        onClick={() => handleJumpTo(issue.taskId)}
                      >
                        Go →
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
