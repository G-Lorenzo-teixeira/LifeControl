import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { COR_SEM_TAG } from '../utils/storage'
import './Calendario.css'

export default function Calendario({ mesAtual, onMudarMes, diaSelecionado, onCliqueDia, onDuploCliqueDia, onCliqueEvento, contagemPorDia, eventosPorDia = {} }) {
  const inicioMes = startOfMonth(mesAtual)
  const fimMes = endOfMonth(mesAtual)
  const dias = eachDayOfInterval({ start: inicioMes, end: fimMes })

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
          const info = contagemPorDia?.[dataStr] || { total: 0, pendentes: 0 }
          const eventos = eventosPorDia[dataStr] || []
          const selecionado = diaSelecionado && isSameDay(dia, diaSelecionado)

          return (
            <button
              key={dataStr}
              type="button"
              className={`dia-celula ${isToday(dia) ? 'hoje' : ''} ${selecionado ? 'selecionado' : ''} ${eventos.length > 0 ? 'com-eventos' : ''}`}
              onClick={() => onCliqueDia(dia)}
              onDoubleClick={(e) => { e.preventDefault(); onDuploCliqueDia?.(dia) }}
            >
              <span className="dia-numero">{format(dia, 'd')}</span>
              {eventos.length > 0 ? (
                <div className="dia-eventos">
                  {eventos.slice(0, 3).map((ev, i) => {
                    const concluida = ev.tipo === 'meta' && ev.item?.concluida
                    return (
                    <div
                      key={i}
                      className={`dia-evento ${concluida ? 'concluida' : ''}`}
                      title={ev.texto}
                      style={{
                        borderColor: ev.cor || COR_SEM_TAG,
                        backgroundColor: (ev.cor || COR_SEM_TAG) + '20'
                      }}
                      onClick={(e) => { e.stopPropagation(); onCliqueEvento?.({ ...ev, dataDia: dataStr }) }}
                    >
                      {ev.recorrente && <span className="ev-recorrente" title="Recorrente">↻</span>}
                      <span className="ev-texto">{ev.hora ? `${ev.hora} ` : ''}{ev.texto}</span>
                    </div>
                  )})}
                  {eventos.length > 3 && (
                    <div className="dia-evento dia-evento-mais" style={{ borderColor: COR_SEM_TAG, backgroundColor: COR_SEM_TAG + '20' }}>
                      +{eventos.length - 3} mais
                    </div>
                  )}
                </div>
              ) : info.total > 0 ? (
                <span className={`dia-badge ${info.pendentes > 0 ? 'tem-pendentes' : 'todas-feitas'}`}>
                  {info.total}
                </span>
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}
