import { parseISO, startOfWeek, differenceInWeeks, format } from 'date-fns'

/**
 * Verifica se um item da rotina se aplica a uma determinada data.
 * Rotinas só se aplicam do dia de cadastro em diante (não em datas retroativas).
 */
export function itemRotinaAplicaAoDia(item, data) {
  const dataStr = format(data, 'yyyy-MM-dd')
  const dataInicio = item.dataInicio || (item.createdAt ? format(parseISO(item.createdAt), 'yyyy-MM-dd') : null)
  if (dataInicio && dataStr < dataInicio) return false

  const periodicidade = item.periodicidade || 'semanal'

  // Migração: itens antigos sem periodicidade = semanal com diaSemana
  if (!item.periodicidade && item.diaSemana !== undefined) {
    return data.getDay() === item.diaSemana
  }

  switch (periodicidade) {
    case 'diaria':
      return true

    case 'semanal': {
      const dias = item.diasSemana || (item.diaSemana !== undefined ? [item.diaSemana] : [])
      return dias.includes(data.getDay())
    }

    case 'mensal': {
      const diaDoMes = item.diaDoMes ?? 1
      return data.getDate() === diaDoMes
    }

    case 'anual': {
      const mes = item.mes ?? 1
      const diaDoMes = item.diaDoMes ?? 1
      return data.getMonth() + 1 === mes && data.getDate() === diaDoMes
    }

    case 'alternada': {
      const diaSemana = item.diaSemana ?? 0
      if (data.getDay() !== diaSemana) return false

      const dataInicio = item.dataInicioAlternada
        ? parseISO(item.dataInicioAlternada)
        : new Date(data.getFullYear(), data.getMonth(), 1)

      const inicioSemana = startOfWeek(dataInicio, { weekStartsOn: 0 })
      const inicioSemanaData = startOfWeek(data, { weekStartsOn: 0 })
      const semanas = Math.abs(differenceInWeeks(inicioSemanaData, inicioSemana))

      return semanas % 2 === 0
    }

    default:
      return false
  }
}

export const PERIODICIDADE_OPCOES = [
  { value: 'diaria', label: 'Todos os dias' },
  { value: 'semanal', label: 'Toda semana' },
  { value: 'mensal', label: 'Todo mês' },
  { value: 'anual', label: 'Todo ano' },
  { value: 'alternada', label: 'Uma semana sim, uma não' },
]

export function descricaoPeriodicidade(item) {
  const p = item.periodicidade || 'semanal'

  if (p === 'diaria') return 'Todo dia'
  if (p === 'semanal') {
    const dias = item.diasSemana || (item.diaSemana !== undefined ? [item.diaSemana] : [])
    const nomes = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
    if (dias.length === 0) return 'Semanal'
    if (dias.length === 7) return 'Todo dia'
    return `Toda ${dias.map(d => nomes[d]).join(', ')}`
  }
  if (p === 'mensal') return `Todo dia ${item.diaDoMes ?? 1}`
  if (p === 'anual') return `${String(item.diaDoMes ?? 1).padStart(2, '0')}/${String(item.mes ?? 1).padStart(2, '0')}`
  if (p === 'alternada') {
    const nomes = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
    return `Semana sim/não (${nomes[item.diaSemana ?? 0]})`
  }
  return ''
}
