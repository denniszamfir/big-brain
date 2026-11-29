// Fereastră de confirmare în pagină (fără confirm() din browser). Esc = renunță.
import { useEffect } from 'react'
import BrickButton from './BrickButton.jsx'
import './ConfirmDialog.css'

export default function ConfirmDialog({ open, title, text, confirmLabel, cancelLabel, onConfirm, onCancel }) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onCancel])

  if (!open) return null
  return (
    <div className="dialog-backdrop" onClick={onCancel}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="dialog-title">{title}</h2>
        <p>{text}</p>
        <div className="dialog__actions">
          <BrickButton variant="secondary" onClick={onConfirm}>
            {confirmLabel}
          </BrickButton>
          <BrickButton onClick={onCancel} autoFocus>
            {cancelLabel}
          </BrickButton>
        </div>
      </div>
    </div>
  )
}
