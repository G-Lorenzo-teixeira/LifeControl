import { format, startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths, isSameMonth, isSameDay, isToday } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import './Calendario.css'

export default function Calendario({ mesAtual, onMudarMes, diaSelecionado, onSelecionarDia, contagemPorDia }) {
  const inicioMes = startOfMonth(mesAtual)
  const fimMes = endOfMonth(mesAtual)
  const dias = eachDayOfInterval({ start: inicioMes, end: fimMes })

  // Preencher início do mês para alinhar com o dia da semana
  const primeiroDiaSemana = inicioMes.getDay()
  const diasVaziosInicio = Array(primeiroDiaSemana).fill(null)

  return (
    <div className="calendario">
      <div className="calendario-header">
        <button type="button" onClick={() => onMudarMes(-1)}>←</button>
        <h3>{format(mesAtual, 'MMMM yyyy', { locale: ptBR })}</h3>
        <button type="button" onClick={() => onMudarMes(1)}>→</button>
      </div>
      <div className="calendario-semana">
        {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => (
          <span key={d} className="dia-semana-label">{d}</span>
        ))}
      </div>
      <div className="calendario-grid">
        {diasVaziosInicio.map((_, i) => <div key={`empty-${i}`} className="dia-celula vazio" />)}
        {dias.map(dia => {
          const dataStr = format(dia, 'yyyy-MM-dd')
          const info = contagemPorDia[dataStr] || { total: 0, pendentes: 0 }
          const selecionado = diaSelecionado && isSameDay(dia, diaSelecionado)

          return (
            <button
              key={dataStr}
              type="button"
              className={`dia-celula ${isToday(dia) ? 'hoje' : ''} ${selecionado ? 'selecionado' : ''}`}
              onClick={() => onSelecionarDia(dia)}
            >
              <span className="dia-numero">{format(dia, 'd')}</span>
              {info.total > 0 && (
                <span className={`dia-badge ${info.pendentes > 0 ? 'tem-pendentes' : 'todas-feitas'}`}>
                  {info.total}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
