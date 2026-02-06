import { useMemo } from 'react'
import { format } from 'date-fns'
import './DataBrasil.css'

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
]

function diasNoMes(ano, mes) {
  return new Date(ano, mes + 1, 0).getDate()
}

export default function DataBrasil({ value, onChange }) {
  // value = 'yyyy-MM-dd'
  const { dia, mes, ano } = useMemo(() => {
    if (!value) {
      const d = new Date()
      return { dia: d.getDate(), mes: d.getMonth(), ano: d.getFullYear() }
    }
    const [y, m, d] = value.split('-').map(Number)
    return { dia: d, mes: m - 1, ano: y }
  }, [value])

  const maxDia = useMemo(() => diasNoMes(ano, mes), [ano, mes])

  const anos = useMemo(() => {
    const atual = new Date().getFullYear()
    return Array.from({ length: 7 }, (_, i) => atual - 2 + i)
  }, [])

  const handleChange = (campo, valor) => {
    let d = dia
    let m = mes
    let a = ano
    if (campo === 'dia') d = Math.min(maxDia, Math.max(1, Number(valor) || 1))
    if (campo === 'mes') m = Math.min(11, Math.max(0, Number(valor)))
    if (campo === 'ano') a = Number(valor) || ano
    const novaData = new Date(a, m, d)
    onChange(format(novaData, 'yyyy-MM-dd'))
  }

  return (
    <div className="data-brasil">
      <select
        value={dia}
        onChange={e => handleChange('dia', e.target.value)}
        className="data-select dia"
        title="Dia"
      >
        {Array.from({ length: maxDia }, (_, i) => i + 1).map(d => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>
      <span className="data-sep">/</span>
      <select
        value={mes}
        onChange={e => handleChange('mes', e.target.value)}
        className="data-select mes"
        title="Mês"
      >
        {MESES.map((nome, i) => (
          <option key={i} value={i}>{nome}</option>
        ))}
      </select>
      <span className="data-sep">/</span>
      <select
        value={ano}
        onChange={e => handleChange('ano', e.target.value)}
        className="data-select ano"
        title="Ano"
      >
        {anos.map(a => (
          <option key={a} value={a}>{a}</option>
        ))}
      </select>
    </div>
  )
}
