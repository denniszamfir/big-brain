// Butonul-cărămidă: are o „margine” dedesubt și coboară când e apăsat.
import './BrickButton.css'

export default function BrickButton({ variant = 'primary', size = 'md', className = '', children, ...rest }) {
  return (
    <button type="button" className={`brick-btn brick-btn--${variant} brick-btn--${size} ${className}`} {...rest}>
      {children}
    </button>
  )
}
