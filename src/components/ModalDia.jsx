import { format, isToday } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import './ModalDia.css'

export default function ModalDia({
  dia,
  metasDoDia,
  rotinaDoDia,
  tags,
  onFechar,
  onAdicionarTarefa,
  onAdicionarRotina,
  onMarcarFeita,
  onExcluirMeta,
  onExcluirRotina,
  onAbrirDetalheRotina,
}) {
  const ehHoje = dia && isToday(dia)
  const vazio = metasDoDia.length === 0 && rotinaDoDia.length === 0
  const mensagemVazio = ehHoje ? 'Nada planejado pra hoje ainda.' : 'Nada planejado para este dia ainda.'

  const getTagNome = (id) => tags.find(t => t.id === id)?.nome || ''

  return (
    <div className="modal-overlay" onClick={onFechar}>
      <div className="modal-dia" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            {dia ? format(dia, "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : ''}
            {ehHoje && <span className="badge-hoje">Hoje</span>}
          </h2>
          <button type="button" className="modal-fechar" onClick={onFechar}>×</button>
        </div>

        <div className="modal-body">
          {vazio ? (
            <div className="modal-vazio">
              <p className="mensagem-vazio">{mensagemVazio}</p>
              <p className="mensagem-vazio-sub">Adicione uma tarefa ou um item da rotina para este dia.</p>
              <div className="modal-atalhos">
                <button type="button" className="btn-atalho" onClick={onAdicionarTarefa}>
                  Cadastrar Tarefa
                </button>
                <button type="button" className="btn-atalho" onClick={onAdicionarRotina}>
                  Cadastrar na Rotina
                </button>
              </div>
            </div>
          ) : (
            <>
              {metasDoDia.length > 0 && (
                <section className="modal-secao">
                  <h3>Tarefas</h3>
                  <ul>
                    {metasDoDia.map(meta => (
                      <li key={meta.id} className={`modal-item meta ${meta.concluida ? 'concluida' : ''}`}>
                        <div className="modal-item-status">
                          {meta.concluida ? 'Feitas ✓' : 'A Fazer'}
                        </div>
                        <div className="modal-item-conteudo">
                          <span className="modal-item-titulo">{meta.titulo}</span>
                          {meta.descricao && <span className="modal-item-desc">{meta.descricao}</span>}
                          {meta.tagIds?.length > 0 && (
                            <div className="modal-item-tags">
                              {meta.tagIds.map(tid => (
                                <span key={tid} className="tag-pill">{getTagNome(tid)}</span>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="modal-item-acoes">
                          {!meta.concluida && (
                            <button type="button" className="btn-feita" onClick={() => onMarcarFeita(meta.id)}>
                              Marcar como Feita
                            </button>
                          )}
                          <button type="button" className="btn-excluir" onClick={() => onExcluirMeta(meta.id)} title="Excluir">×</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {rotinaDoDia.length > 0 && (
                <section className="modal-secao">
                  <h3>Rotina (semanal)</h3>
                  <ul>
                    {rotinaDoDia.map(item => (
                      <li key={item.id} className="modal-item rotina">
                        <div className="modal-item-conteudo">
                          <span className="modal-item-titulo">{item.titulo || item.materia}</span>
                          <span className="modal-item-duracao">{item.duracao} min</span>
                          {item.descricao && <span className="modal-item-desc">{item.descricao}</span>}
                          {item.tagIds?.length > 0 && (
                            <div className="modal-item-tags">
                              {item.tagIds.map(tid => (
                                <span key={tid} className="tag-pill">{getTagNome(tid)}</span>
                              ))}
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          className="btn-excluir"
                          onClick={() => (onAbrirDetalheRotina ? onAbrirDetalheRotina({ tipo: 'rotina', item, dataDia: dia ? format(dia, 'yyyy-MM-dd') : null }) : onExcluirRotina(item.id))}
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <div className="modal-atalhos footer">
                <button type="button" className="btn-atalho secundario" onClick={onAdicionarTarefa}>
                  Cadastrar Tarefa
                </button>
                <button type="button" className="btn-atalho secundario" onClick={onAdicionarRotina}>
                  Cadastrar Rotina
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
