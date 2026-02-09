import './ToggleSwitch.css'

/**
 * Toggle switch (on/off) estilo pílula com indicador deslizante.
 */
export default function ToggleSwitch({ checked = false, onChange, label, className = '' }) {
  return (
    <label className={`toggle-switch ${className}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={e => onChange?.(e.target.checked)}
        className="toggle-switch-input"
      />
      <span className="toggle-switch-slider" />
      {label && <span className="toggle-switch-label">{label}</span>}
    </label>
  )
}
