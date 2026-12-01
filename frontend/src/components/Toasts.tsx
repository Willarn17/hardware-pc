import type { Toast } from '../types'
import { CloseIcon } from './icons'

interface ToastsProps {
  toasts: Toast[]
  onDismiss: (id: number) => void
}

export function Toasts({ toasts, onDismiss }: ToastsProps) {
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.kind}`}>
          <span>{toast.message}</span>
          <button
            type="button"
            className="icon-button small"
            onClick={() => onDismiss(toast.id)}
            aria-label="Cerrar aviso"
          >
            <CloseIcon />
          </button>
        </div>
      ))}
    </div>
  )
}
