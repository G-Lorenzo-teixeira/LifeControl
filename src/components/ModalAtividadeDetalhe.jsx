import { useState } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import './ModalAtividadeDetalhe.css'

export default function ModalAtividadeDetalhe({ atividade, tags, onFechar, onMarcarFeita, onExcluir }) {
  const [confirmandoExcluir, setConfirmandoExcluir] = useState(false)
  const [escolhendoTipoExclusao, setEscolhendoTipoExclusao] = useState(false)
  const [tipoExclusaoRotina, setTipoExclusaoRotina] = useState(null) // 'rotina' | 'evento'
  if (!atividade) return null

  const { tipo, item, dataDia } = atividade

  const handleExcluirClick = () => {
    if (tipo === 'rotina') {
      setEscolhendoTipoExclusao(true)
    } else {
      setConfirmandoExcluir(true)
    }
  }

  const handleEscolherRotinaInteira = () => {
    setTipoExclusaoRotina('rotina')
    setEscolhendoTipoExclusao(false)
    setConfirmandoExcluir(true)
  }

  const handleEscolherApenasEvento = () => {
    setTipoExclusaoRotina('evento')
    setEscolhendoTipoExclusao(false)
    setConfirmandoExcluir(true)
  }

  const handleConfirmarExcluir = () => {
    if (tipo === 'meta') {
      onExcluir({ tipo: 'meta', id: item.id })
    } else {
      onExcluir({ tipo: 'rotina', id: item.id, opcao: tipoExclusaoRotina, dataDia })
    }
    setConfirmandoExcluir(false)
    setTipoExclusaoRotina(null)
  }

  const handleCancelarExcluir = () => {
    setConfirmandoExcluir(false)
    setEscolhendoTipoExclusao(false)
    setTipoExclusaoRotina(null)
  }
  const getTagNome = (id) => tags?.find(t => t.id === id)?.nome || ''

  return (
    <div className="modal-overlay" onClick={onFechar}>
      <div className="modal-atividade" onClick={e => e.stopPropagation()}>
        <div className="modal-atividade-header">
          <h2>{tipo === 'meta' ? 'Tarefa' : 'Item da Rotina'}</h2>
          <button type="button" className="modal-fechar" onClick={onFechar}>×</button>
        </div>
        <div className="modal-atividade-body">
          <div className="modal-atividade-campo">
            <span className="label">Título</span>
            <span className="valor">{item.titulo || item.materia || '—'}</span>
          </div>
          {item.descricao && (
            <div className="modal-atividade-campo">
              <span className="label">Descrição</span>
              <span className="valor">{item.descricao}</span>
            </div>
          )}
          {!item.diaInteiro && (item.hora || item.horaInicio) && (
            <div className="modal-atividade-campo">
              <span className="label">Horário</span>
              <span className="valor">
                {item.horaFim ? `${item.hora || item.horaInicio} até ${item.horaFim}` : (item.hora || item.horaInicio)}
              </span>
            </div>
          )}
          {item.diaInteiro && (
            <div className="modal-atividade-campo">
              <span className="label">Horário</span>
              <span className="valor">Dia inteiro</span>
            </div>
          )}
          {tipo === 'meta' && item.data && (
            <div className="modal-atividade-campo">
              <span className="label">Data</span>
              <span className="valor">{format(new Date(item.data + 'T12:00:00'), "dd/MM/yyyy", { locale: ptBR })}</span>
            </div>
          )}
          {tipo === 'rotina' && item.duracao && (
            <div className="modal-atividade-campo">
              <span className="label">Duração</span>
              <span className="valor">{item.duracao} min</span>
            </div>
          )}
          {item.tagIds?.length > 0 && (
            <div className="modal-atividade-campo">
              <span className="label">Tags</span>
              <div className="modal-atividade-tags">
                {item.tagIds.map(tid => (
                  <span key={tid} className="tag-pill">{getTagNome(tid)}</span>
                ))}
              </div>
            </div>
          )}
          {tipo === 'meta' && (
            <div className="modal-atividade-status">
              Status: <strong>{item.concluida ? 'Feita ✓' : 'A Fazer'}</strong>
            </div>
          )}
        </div>
        <div className="modal-atividade-acoes">
          {escolhendoTipoExclusao ? (
            <div className="modal-atividade-confirmar">
              <p className="modal-confirmar-texto">Excluir a rotina inteira ou somente este evento?</p>
              <div className="modal-confirmar-botoes modal-confirmar-opcoes">
                <button type="button" className="btn-opcao-excluir" onClick={handleEscolherApenasEvento}>
                  Apenas este evento
                </button>
                <button type="button" className="btn-opcao-excluir btn-opcao-rotina" onClick={handleEscolherRotinaInteira}>
                  Rotina inteira
                </button>
              </div>
              <button type="button" className="btn-cancelar-link" onClick={handleCancelarExcluir}>Cancelar</button>
            </div>
          ) : confirmandoExcluir ? (
            <div className="modal-atividade-confirmar">
              <p className="modal-confirmar-texto">Tem certeza que deseja excluir?</p>
              <div className="modal-confirmar-botoes">
                <button type="button" className="btn-confirmar-nao" onClick={handleCancelarExcluir}>Não</button>
                <button type="button" className="btn-confirmar-sim" onClick={handleConfirmarExcluir}>Sim</button>
              </div>
            </div>
          ) : (
            <>
              {tipo === 'meta' && !item.concluida && (
                <button type="button" className="btn-feita" onClick={() => onMarcarFeita(item.id)}>
                  Marcar como Feita
                </button>
              )}
              <button type="button" className="btn-excluir" onClick={handleExcluirClick}>
                Excluir
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
