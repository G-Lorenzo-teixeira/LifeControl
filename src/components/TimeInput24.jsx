import { useCallback, useRef, useEffect, useState } from 'react'
import './TimeInput24.css'

const OPCOES_30MIN = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2)
  const m = (i % 2) * 30
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
})

function soNumeros(str) {
  return (str || '').replace(/\D/g, '')
}

function parseDigitInput(digits) {
  if (!digits || digits.length === 0) return '00:00'
  const d = digits.length > 4 ? digits.slice(-4) : digits.slice(0, 4)
  if (d.length <= 2) {
    const h = Math.min(parseInt(d, 10) || 0, 23)
    return `${String(h).padStart(2, '0')}:00`
  }
  const h = Math.min(parseInt(d.slice(0, 2), 10) || 0, 23)
  const m = Math.min(parseInt(d.slice(2, 4), 10) || 0, 59)
  const mArredondado = m < 30 ? 0 : 30
  return `${String(h).padStart(2, '0')}:${String(mArredondado).padStart(2, '0')}`
}

/**
 * Campo de horário em formato 24h.
 * Clicar nos números: digitar.
 * Clicar na seta: selecionar de 30 em 30 minutos.
 */
export default function TimeInput24({ value = '09:00', onChange, className = '' }) {
  const [dropdownAberto, setDropdownAberto] = useState(false)
  const [focado, setFocado] = useState(false)
  const [digitsLocais, setDigitsLocais] = useState('')
  const containerRef = useRef(null)

  const valorFormatado = (v) => {
    const match = (v || '09:00').match(/^(\d{1,2}):(\d{2})$/)
    if (!match) return '09:00'
    const [, h, m] = match
    return `${h.padStart(2, '0')}:${m}`
  }

  const valorExibir = focado
    ? (digitsLocais.length > 2 ? `${digitsLocais.slice(0, 2)}:${digitsLocais.slice(2)}` : digitsLocais)
    : valorFormatado(value)

  const handleInputChange = useCallback((e) => {
    const digits = soNumeros(e.target.value).slice(0, 4)
    setDigitsLocais(digits)
    onChange?.(parseDigitInput(digits))
  }, [onChange])

  const handleFocus = useCallback(() => {
    setFocado(true)
    const v = value || '09:00'
    const d = v.replace(/\D/g, '').slice(0, 4)
    setDigitsLocais(d || '')
  }, [value])

  const handleBlur = useCallback(() => {
    setFocado(false)
  }, [])

  const handleKeyDown = useCallback((e) => {
    const permitidos = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete']
    if (permitidos.includes(e.key)) return
    if (/^\d$/.test(e.key)) return
    e.preventDefault()
  }, [])

  const handleSelectOpcao = useCallback((opcao) => {
    onChange?.(opcao)
    setDropdownAberto(false)
  }, [onChange])

  const handleToggleDropdown = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setDropdownAberto(prev => !prev)
  }, [])

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setDropdownAberto(false)
      }
    }
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [])

  return (
    <div className={`time-input-24 ${className}`} ref={containerRef}>
      <input
        type="text"
        inputMode="numeric"
        value={valorExibir}
        onChange={handleInputChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder="00:00"
        maxLength={5}
        aria-label="Horário"
      />
      <button
        type="button"
        className="time-dropdown-trigger"
        onClick={handleToggleDropdown}
        aria-expanded={dropdownAberto}
        aria-haspopup="listbox"
        aria-label="Selecionar horário"
        title="Selecionar horário (30 em 30 min)"
      >
        <span className="time-chevron">▼</span>
      </button>
      {dropdownAberto && (
        <ul
          className="time-dropdown-list"
          role="listbox"
        >
          {OPCOES_30MIN.map(opcao => (
            <li
              key={opcao}
              role="option"
              aria-selected={opcao === valorExibir}
              className={`time-dropdown-item ${opcao === valorExibir ? 'selected' : ''}`}
              onClick={() => handleSelectOpcao(opcao)}
            >
              {opcao}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
