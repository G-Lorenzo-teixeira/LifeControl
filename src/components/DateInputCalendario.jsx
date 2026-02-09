import { useState, useRef, useEffect } from 'react'
import { format, parse, isValid, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import './DateInputCalendario.css'

/**
 * Input de data: digitar (dd/MM/yyyy) ou selecionar no calendário.
 */
export default function DateInputCalendario({ value = '', onChange, minDate, maxDate, className = '' }) {
  const [inputTexto, setInputTexto] = useState('')
  const [calendarioAberto, setCalendarioAberto] = useState(false)
  const [mesCalendario, setMesCalendario] = useState(() => value ? parse(value, 'yyyy-MM-dd', new Date()) : new Date())
  const containerRef = useRef(null)

  let valorData = null
  if (value) {
    const d = parse(value, 'yyyy-MM-dd', new Date())
    if (isValid(d)) valorData = d
  }

  useEffect(() => {
    if (value) {
      const d = parse(value, 'yyyy-MM-dd', new Date())
      if (isValid(d)) {
        setInputTexto(format(d, 'dd/MM/yyyy'))
        setMesCalendario(d)
      } else {
        setInputTexto('')
      }
    } else {
      setInputTexto('')
    }
  }, [value])

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setCalendarioAberto(false)
      }
    }
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [])

  const handleInputChange = (e) => {
    const txt = e.target.value.replace(/\D/g, '')
    let formatted = ''
    if (txt.length >= 2) formatted = txt.slice(0, 2) + '/'
    if (txt.length >= 4) formatted += txt.slice(2, 4) + '/'
    if (txt.length >= 8) formatted += txt.slice(4, 8)
    else if (txt.length > 4) formatted += txt.slice(4)
    setInputTexto(formatted)

    if (txt.length === 8) {
      const d = parse(formatted, 'dd/MM/yyyy', new Date())
      if (isValid(d)) {
        onChange?.(format(d, 'yyyy-MM-dd'))
      }
    }
  }

  const handleInputBlur = () => {
    if (inputTexto.length === 10) {
      const d = parse(inputTexto, 'dd/MM/yyyy', new Date())
      if (isValid(d)) {
        onChange?.(format(d, 'yyyy-MM-dd'))
      } else {
        setInputTexto(valorData ? format(valorData, 'dd/MM/yyyy') : '')
      }
    } else if (!valorData) {
      setInputTexto('')
    }
  }

  const handleSelecionarDia = (dia) => {
    onChange?.(format(dia, 'yyyy-MM-dd'))
    setCalendarioAberto(false)
  }

  const handleHoje = () => {
    const hoje = new Date()
    onChange?.(format(hoje, 'yyyy-MM-dd'))
    setMesCalendario(hoje)
    setCalendarioAberto(false)
  }

  const inicio = startOfMonth(mesCalendario)
  const fim = endOfMonth(mesCalendario)
  const dias = eachDayOfInterval({ start: inicio, end: fim })
  const primeiroDia = inicio.getDay()
  const vazios = Array(primeiroDia).fill(null)

  return (
    <div className={`date-input-calendario ${className}`} ref={containerRef}>
      <div className="date-input-wrapper">
        <input
          type="text"
          inputMode="numeric"
          value={inputTexto}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          placeholder="dd/mm/aaaa"
          maxLength={10}
          className="date-input-field"
          aria-label="Data"
        />
        <button
          type="button"
          className="date-calendar-trigger"
          onClick={() => setCalendarioAberto(prev => !prev)}
          aria-expanded={calendarioAberto}
          title="Abrir calendário"
        >
          <span className="date-chevron">📅</span>
        </button>
      </div>
      {calendarioAberto && (
        <div className="date-calendario-popover">
          <div className="date-calendario-header">
            <button type="button" onClick={() => setMesCalendario(d => subMonths(d, 1))} aria-label="Mês anterior">‹</button>
            <span>{format(mesCalendario, 'MMMM yyyy', { locale: ptBR })}</span>
            <button type="button" onClick={() => setMesCalendario(d => addMonths(d, 1))} aria-label="Próximo mês">›</button>
          </div>
          <div className="date-calendario-semana">
            {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => (
              <span key={i} className="dia-semana">{d}</span>
            ))}
          </div>
          <div className="date-calendario-grid">
            {vazios.map((_, i) => (
              <span key={`vazio-${i}`} className="dia-vazio" />
            ))}
            {dias.map(dia => (
              <button
                key={dia.toISOString()}
                type="button"
                className={`dia-btn ${valorData && isSameDay(dia, valorData) ? 'selecionado' : ''} ${!isSameMonth(dia, mesCalendario) ? 'outro-mes' : ''}`}
                onClick={() => handleSelecionarDia(dia)}
              >
                {format(dia, 'd')}
              </button>
            ))}
          </div>
          <button type="button" className="date-hoje-btn" onClick={handleHoje}>Hoje</button>
        </div>
      )}
    </div>
  )
}
