import { useCallback, useRef, useEffect, useState } from 'react'
import './TimeRangeInput.css'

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

function minutosEntre(inicio, fim) {
  const [h1, m1] = (inicio || '00:00').split(':').map(Number)
  const [h2, m2] = (fim || '00:00').split(':').map(Number)
  return (h2 * 60 + m2) - (h1 * 60 + m1)
}

function formatarDuracao(min) {
  if (min <= 0) return ''
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  if (m === 0) return h === 1 ? '1 hora' : `${h} horas`
  return `${h}h${String(m).padStart(2, '0')}`
}

/**
 * Input de faixa de horário: início até fim.
 * Digitação manual ou dropdown (30 em 30 min). O dropdown de fim mostra a duração.
 */
export default function TimeRangeInput({
  horaInicio = '08:00',
  horaFim = '08:30',
  onChange,
  className = ''
}) {
  const [dropdownInicio, setDropdownInicio] = useState(false)
  const [dropdownFim, setDropdownFim] = useState(false)
  const [focadoInicio, setFocadoInicio] = useState(false)
  const [focadoFim, setFocadoFim] = useState(false)
  const [digitsInicio, setDigitsInicio] = useState('')
  const [digitsFim, setDigitsFim] = useState('')
  const containerRef = useRef(null)

  const valorFormatado = (v) => {
    const match = (v || '00:00').match(/^(\d{1,2}):(\d{2})$/)
    if (!match) return '00:00'
    const [, h, m] = match
    return `${h.padStart(2, '0')}:${m}`
  }

  const exibirInicio = focadoInicio
    ? (digitsInicio.length > 2 ? `${digitsInicio.slice(0, 2)}:${digitsInicio.slice(2)}` : digitsInicio)
    : valorFormatado(horaInicio)
  const exibirFim = focadoFim
    ? (digitsFim.length > 2 ? `${digitsFim.slice(0, 2)}:${digitsFim.slice(2)}` : digitsFim)
    : valorFormatado(horaFim)

  const opcoesFim = OPCOES_30MIN.filter(op => op > horaInicio)
  const opcoesFimComFallback = opcoesFim.length > 0 ? opcoesFim : [horaInicio]

  const handleInputInicio = useCallback((e) => {
    const digits = soNumeros(e.target.value).slice(0, 4)
    setDigitsInicio(digits)
    const parsed = parseDigitInput(digits)
    const idx = OPCOES_30MIN.indexOf(parsed)
    const proxima = OPCOES_30MIN[idx + 1] || parsed
    const novaFim = parsed >= horaFim ? proxima : horaFim
    onChange?.({ horaInicio: parsed, horaFim: novaFim })
  }, [onChange, horaFim])

  const handleInputFim = useCallback((e) => {
    const digits = soNumeros(e.target.value).slice(0, 4)
    setDigitsFim(digits)
    const parsed = parseDigitInput(digits)
    if (parsed > horaInicio) onChange?.({ horaInicio, horaFim: parsed })
  }, [onChange, horaInicio])

  const handleFocusInicio = useCallback(() => {
    setFocadoInicio(true)
    const d = (horaInicio || '00:00').replace(/\D/g, '').slice(0, 4)
    setDigitsInicio(d || '')
  }, [horaInicio])

  const handleFocusFim = useCallback(() => {
    setFocadoFim(true)
    const d = (horaFim || '00:00').replace(/\D/g, '').slice(0, 4)
    setDigitsFim(d || '')
  }, [horaFim])

  const handleBlurInicio = useCallback(() => setFocadoInicio(false), [])
  const handleBlurFim = useCallback(() => setFocadoFim(false), [])

  const handleKeyDown = useCallback((e) => {
    const permitidos = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete']
    if (permitidos.includes(e.key)) return
    if (/^\d$/.test(e.key)) return
    e.preventDefault()
  }, [])

  const handleSelectInicio = useCallback((opcao) => {
    const idx = OPCOES_30MIN.indexOf(opcao)
    const proxima = OPCOES_30MIN[idx + 1]
    const novaFim = opcao >= horaFim ? (proxima || opcao) : horaFim
    onChange?.({ horaInicio: opcao, horaFim: novaFim })
    setDropdownInicio(false)
  }, [onChange, horaFim])

  const handleSelectFim = useCallback((opcao) => {
    onChange?.({ horaInicio, horaFim: opcao })
    setDropdownFim(false)
  }, [onChange, horaInicio])

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setDropdownInicio(false)
        setDropdownFim(false)
      }
    }
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [])

  return (
    <div className={`time-range-input ${className}`} ref={containerRef}>
      <div className="time-range-field">
        <input
          type="text"
          inputMode="numeric"
          value={exibirInicio}
          onChange={handleInputInicio}
          onFocus={handleFocusInicio}
          onBlur={handleBlurInicio}
          onKeyDown={handleKeyDown}
          className="time-range-display"
          onClick={() => setDropdownInicio(prev => !prev)}
          placeholder="00:00"
          maxLength={5}
        />
        <button
          type="button"
          className="time-range-chevron"
          onClick={() => setDropdownInicio(prev => !prev)}
          aria-expanded={dropdownInicio}
        >
          ▼
        </button>
        {dropdownInicio && (
          <ul className="time-range-dropdown">
            {OPCOES_30MIN.map(op => (
              <li
                key={op}
                className={op === horaInicio ? 'selected' : ''}
                onClick={() => handleSelectInicio(op)}
              >
                {op}
              </li>
            ))}
          </ul>
        )}
      </div>
      <span className="time-range-sep">até</span>
      <div className="time-range-field">
        <input
          type="text"
          inputMode="numeric"
          value={exibirFim}
          onChange={handleInputFim}
          onFocus={handleFocusFim}
          onBlur={handleBlurFim}
          onKeyDown={handleKeyDown}
          className="time-range-display"
          onClick={() => setDropdownFim(prev => !prev)}
          placeholder="00:00"
          maxLength={5}
        />
        <button
          type="button"
          className="time-range-chevron"
          onClick={() => setDropdownFim(prev => !prev)}
          aria-expanded={dropdownFim}
        >
          ▼
        </button>
        {dropdownFim && (
          <ul className="time-range-dropdown">
            {opcoesFimComFallback.map(op => {
              const dur = minutosEntre(horaInicio, op)
              return (
                <li
                  key={op}
                  className={op === horaFim ? 'selected' : ''}
                  onClick={() => handleSelectFim(op)}
                >
                  {op} {dur > 0 && <span className="duracao">({formatarDuracao(dur)})</span>}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
