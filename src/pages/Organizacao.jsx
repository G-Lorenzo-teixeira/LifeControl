import { useState, useEffect, useMemo } from 'react'
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { getOrganizacao, saveOrganizacao } from '../utils/storage'
import Calendario from '../components/Calendario'
import ModalDia from '../components/ModalDia'
import DataBrasil from '../components/DataBrasil'
import GerenciarTags from '../components/GerenciarTags'
import './Organizacao.css'

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export default function Organizacao() {
  const [data, setData] = useState(getOrganizacao())
  const [activeTab, setActiveTab] = useState('metas')
  const [mesAtual, setMesAtual] = useState(new Date())
  const [diaSelecionado, setDiaSelecionado] = useState(new Date())
  const [modalDiaAberto, setModalDiaAberto] = useState(null)
  const [rotinaForm, setRotinaForm] = useState({
    titulo: '',
    duracao: 60,
    descricao: '',
    diaSemana: new Date().getDay(),
    tagIds: []
  })
  const [metaForm, setMetaForm] = useState({
    titulo: '',
    descricao: '',
    data: format(new Date(), 'yyyy-MM-dd'),
    prioridade: 'media',
    tagIds: []
  })

  useEffect(() => {
    saveOrganizacao(data)
  }, [data])

  // Ao selecionar um dia (ou abrir modal), atualiza o formulário
  useEffect(() => {
    const dia = modalDiaAberto || diaSelecionado
    setMetaForm(prev => ({ ...prev, data: format(dia, 'yyyy-MM-dd') }))
  }, [diaSelecionado, modalDiaAberto])

  const { rotina, metas, tags } = data

  // Contagem por dia: metas da data + itens da rotina (repetidos semanalmente)
  const contagemPorDia = useMemo(() => {
    const acc = {}
    const inicio = startOfMonth(mesAtual)
    const fim = endOfMonth(mesAtual)
    const dias = eachDayOfInterval({ start: inicio, end: fim })
    dias.forEach(dia => {
      const dataStr = format(dia, 'yyyy-MM-dd')
      const diaSemana = dia.getDay()
      const countMetas = metas.filter(m => m.data === dataStr).length
      const pendentesMetas = metas.filter(m => m.data === dataStr && !m.concluida).length
      const countRotina = rotina.filter(r => r.diaSemana === diaSemana).length
      acc[dataStr] = {
        total: countMetas + countRotina,
        pendentes: pendentesMetas
      }
    })
    return acc
  }, [mesAtual, metas, rotina])

  const handleMudarMes = (delta) => {
    setMesAtual(prev => delta > 0 ? addMonths(prev, 1) : subMonths(prev, 1))
  }

  const handleCliqueDia = (dia) => {
    setDiaSelecionado(dia)
    setModalDiaAberto(dia)
  }

  const handleAdicionarTarefaDoModal = () => {
    setModalDiaAberto(null)
    setActiveTab('metas')
    setMetaForm(prev => ({ ...prev, data: format(diaSelecionado, 'yyyy-MM-dd') }))
  }

  const handleAdicionarRotinaDoModal = () => {
    setModalDiaAberto(null)
    setActiveTab('rotina')
    setRotinaForm(prev => ({ ...prev, diaSemana: diaSelecionado.getDay() }))
  }

  const handleAddRotina = (e) => {
    e.preventDefault()
    if (!rotinaForm.titulo.trim()) return

    const novoItem = {
      id: Date.now(),
      titulo: rotinaForm.titulo.trim(),
      duracao: rotinaForm.duracao,
      descricao: rotinaForm.descricao || '',
      diaSemana: rotinaForm.diaSemana,
      tagIds: rotinaForm.tagIds || []
    }

    setData(prev => ({
      ...prev,
      rotina: [...prev.rotina, novoItem]
    }))

    setRotinaForm({ titulo: '', duracao: 60, descricao: '', diaSemana: new Date().getDay(), tagIds: [] })
  }

  const handleAddMeta = (e) => {
    e.preventDefault()
    if (!metaForm.titulo.trim()) return

    const novaMeta = {
      id: Date.now(),
      titulo: metaForm.titulo.trim(),
      descricao: metaForm.descricao || '',
      data: metaForm.data,
      prioridade: metaForm.prioridade,
      concluida: false,
      tagIds: metaForm.tagIds || []
    }

    setData(prev => ({
      ...prev,
      metas: [...prev.metas, novaMeta]
    }))

    setMetaForm(prev => ({
      titulo: '',
      descricao: '',
      data: format(new Date(), 'yyyy-MM-dd'),
      prioridade: 'media',
      tagIds: []
    }))
  }

  const marcarComoFeita = (id) => {
    setData(prev => ({
      ...prev,
      metas: prev.metas.map(m => m.id === id ? { ...m, concluida: true } : m)
    }))
  }

  const handleExcluirMeta = (id) => {
    if (confirm('Excluir esta tarefa?')) {
      setData(prev => ({ ...prev, metas: prev.metas.filter(m => m.id !== id) }))
    }
  }

  const handleExcluirRotina = (id) => {
    if (confirm('Excluir este item da rotina?')) {
      setData(prev => ({ ...prev, rotina: prev.rotina.filter(r => r.id !== id) }))
    }
  }

  const salvarTag = (id, nome, ehNova) => {
    if (ehNova) {
      setData(prev => ({ ...prev, tags: [...prev.tags, { id, nome }] }))
    } else {
      setData(prev => ({
        ...prev,
        tags: prev.tags.map(t => t.id === id ? { ...t, nome } : t)
      }))
    }
  }

  const excluirTag = (tagId) => {
    setData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t.id !== tagId),
      metas: prev.metas.map(m => ({
        ...m,
        tagIds: (m.tagIds || []).filter(id => id !== tagId)
      })),
      rotina: prev.rotina.map(r => ({
        ...r,
        tagIds: (r.tagIds || []).filter(id => id !== tagId)
      }))
    }))
  }

  const toggleTagNoForm = (formCampo, tagId) => {
    if (formCampo === 'meta') {
      setMetaForm(prev => {
        const ids = prev.tagIds || []
        const novo = ids.includes(tagId) ? ids.filter(id => id !== tagId) : [...ids, tagId]
        return { ...prev, tagIds: novo }
      })
    } else {
      setRotinaForm(prev => {
        const ids = prev.tagIds || []
        const novo = ids.includes(tagId) ? ids.filter(id => id !== tagId) : [...ids, tagId]
        return { ...prev, tagIds: novo }
      })
    }
  }

  const dataSelecionadaStr = format(diaSelecionado, 'yyyy-MM-dd')
  const tarefasDoDia = metas.filter(m => m.data === dataSelecionadaStr)

  const metasDoModal = modalDiaAberto ? metas.filter(m => m.data === format(modalDiaAberto, 'yyyy-MM-dd')) : []
  const rotinaDoModal = modalDiaAberto ? rotina.filter(r => r.diaSemana === modalDiaAberto.getDay()) : []

  return (
    <div className="organizacao">
      <header className="page-header">
        <h1>📋 Organização do Dia</h1>
        <p className="subtitle">Calendário, tarefas e metas para focar no que importa</p>
      </header>

      <Calendario
        mesAtual={mesAtual}
        onMudarMes={handleMudarMes}
        diaSelecionado={diaSelecionado}
        onSelecionarDia={handleCliqueDia}
        contagemPorDia={contagemPorDia}
      />

      <div className="today-summary">
        <div className="summary-card">
          <h4>Tarefas do dia selecionado</h4>
          <p className="summary-number">{tarefasDoDia.length} total</p>
        </div>
        <div className="summary-card">
          <h4>Pendentes (A Fazer)</h4>
          <p className="summary-number">{tarefasDoDia.filter(m => !m.concluida).length}</p>
        </div>
      </div>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'metas' ? 'active' : ''}`}
          onClick={() => setActiveTab('metas')}
        >
          🎯 Tarefas
        </button>
        <button
          className={`tab ${activeTab === 'rotina' ? 'active' : ''}`}
          onClick={() => setActiveTab('rotina')}
        >
          🔄 Rotina
        </button>
        <button
          className={`tab ${activeTab === 'tags' ? 'active' : ''}`}
          onClick={() => setActiveTab('tags')}
        >
          🏷️ Tags
        </button>
      </div>

      {activeTab === 'metas' && (
        <section className="section-metas">
          <form onSubmit={handleAddMeta} className="form-card">
            <h3>Nova Tarefa para {format(diaSelecionado, "dd/MM/yyyy", { locale: ptBR })}</h3>
            <input
              type="text"
              placeholder="O que você precisa fazer?"
              value={metaForm.titulo}
              onChange={e => setMetaForm(prev => ({ ...prev, titulo: e.target.value }))}
              required
            />
            <input
              type="text"
              placeholder="Detalhes (opcional)"
              value={metaForm.descricao}
              onChange={e => setMetaForm(prev => ({ ...prev, descricao: e.target.value }))}
            />
            <div className="form-tags">
              <span className="form-tags-label">Tags (opcional):</span>
              <div className="form-tags-list">
                {(tags || []).map(tag => (
                  <label key={tag.id} className="tag-check">
                    <input
                      type="checkbox"
                      checked={(metaForm.tagIds || []).includes(tag.id)}
                      onChange={() => toggleTagNoForm('meta', tag.id)}
                    />
                    <span>{tag.nome}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="form-row-inline form-data-prioridade">
              <div className="form-group-data">
                <span className="form-label">Data (dia/mês/ano):</span>
                <DataBrasil value={metaForm.data} onChange={v => setMetaForm(prev => ({ ...prev, data: v }))} />
              </div>
              <select
                value={metaForm.prioridade}
                onChange={e => setMetaForm(prev => ({ ...prev, prioridade: e.target.value }))}
              >
                <option value="baixa">Baixa</option>
                <option value="media">Média</option>
                <option value="alta">Alta</option>
              </select>
              <button type="submit" className="btn-primary">Adicionar</button>
            </div>
          </form>

          <div className="metas-list">
            <h3>Tarefas de {format(diaSelecionado, "EEEE, dd/MM", { locale: ptBR })}</h3>
            {tarefasDoDia.length === 0 ? (
              <p className="empty-state">
                Nenhuma tarefa neste dia. Adicione uma acima ou selecione outro dia no calendário!
              </p>
            ) : (
              <ul>
                {tarefasDoDia
                  .sort((a, b) => {
                    const ordem = { alta: 0, media: 1, baixa: 2 }
                    return (ordem[a.prioridade] ?? 1) - (ordem[b.prioridade] ?? 1)
                  })
                  .map(meta => (
                    <li key={meta.id} className={`meta-item ${meta.concluida ? 'concluida' : ''} prioridade-${meta.prioridade}`}>
                      <div className="meta-status-badge">
                        {meta.concluida ? 'Feitas ✓' : 'A Fazer'}
                      </div>
                      <div className="meta-content">
                        <span className="meta-titulo">{meta.titulo}</span>
                        {meta.descricao && <span className="meta-desc">{meta.descricao}</span>}
                        {meta.tagIds?.length > 0 && (
                          <div className="meta-tags">
                            {meta.tagIds.map(tid => (
                              <span key={tid} className="tag-pill">{tags?.find(t => t.id === tid)?.nome || tid}</span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="meta-actions">
                        {!meta.concluida && (
                          <button type="button" className="btn-marcar-feita" onClick={() => marcarComoFeita(meta.id)}>
                            Marcar como Feita
                          </button>
                        )}
                        <button className="btn-excluir" onClick={() => handleExcluirMeta(meta.id)} title="Excluir">×</button>
                      </div>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {activeTab === 'rotina' && (
        <section className="section-rotina">
          <form onSubmit={handleAddRotina} className="form-card">
            <h3>Item da rotina (repetido semanalmente)</h3>
            <input
              type="text"
              placeholder="O que fazer? (ex: Revisar inglês, Exercício)"
              value={rotinaForm.titulo}
              onChange={e => setRotinaForm(prev => ({ ...prev, titulo: e.target.value }))}
              required
            />
            <input
              type="text"
              placeholder="Detalhes (opcional)"
              value={rotinaForm.descricao}
              onChange={e => setRotinaForm(prev => ({ ...prev, descricao: e.target.value }))}
            />
            <div className="form-tags">
              <span className="form-tags-label">Tags (opcional):</span>
              <div className="form-tags-list">
                {(tags || []).map(tag => (
                  <label key={tag.id} className="tag-check">
                    <input
                      type="checkbox"
                      checked={(rotinaForm.tagIds || []).includes(tag.id)}
                      onChange={() => toggleTagNoForm('rotina', tag.id)}
                    />
                    <span>{tag.nome}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="form-row-inline">
              <select
                value={rotinaForm.diaSemana}
                onChange={e => setRotinaForm(prev => ({ ...prev, diaSemana: parseInt(e.target.value) }))}
              >
                {DIAS_SEMANA.map((dia, i) => (
                  <option key={i} value={i}>{dia}</option>
                ))}
              </select>
              <select
                value={rotinaForm.duracao}
                onChange={e => setRotinaForm(prev => ({ ...prev, duracao: parseInt(e.target.value) }))}
              >
                <option value={30}>30 min</option>
                <option value={60}>1 hora</option>
                <option value={90}>1h30</option>
                <option value={120}>2 horas</option>
              </select>
              <button type="submit" className="btn-primary">Adicionar</button>
            </div>
          </form>

          <div className="rotina-grid">
            <p className="rotina-aviso">Itens abaixo se repetem toda semana no dia indicado.</p>
            {DIAS_SEMANA.map((dia, diaIndex) => {
              const itensDia = rotina.filter(r => r.diaSemana === diaIndex)
              return (
                <div key={dia} className="rotina-dia-card">
                  <h4 className={diaIndex === new Date().getDay() ? 'hoje' : ''}>
                    {dia} {diaIndex === new Date().getDay() && '✓'}
                  </h4>
                  {itensDia.length === 0 ? (
                    <p className="sem-rotina">Nada programado</p>
                  ) : (
                    <ul>
                      {itensDia.map(r => (
                        <li key={r.id} className="rotina-item">
                          <span className="rotina-titulo">{r.titulo || r.materia}</span>
                          <span className="rotina-duracao">{r.duracao} min</span>
                          {r.descricao && <span className="rotina-desc">{r.descricao}</span>}
                          {r.tagIds?.length > 0 && (
                            <div className="rotina-tags">
                              {r.tagIds.map(tid => (
                                <span key={tid} className="tag-pill">{tags?.find(t => t.id === tid)?.nome || tid}</span>
                              ))}
                            </div>
                          )}
                          <button className="btn-excluir-sm" onClick={() => handleExcluirRotina(r.id)}>×</button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {activeTab === 'tags' && (
        <section className="section-tags">
          <GerenciarTags
            tags={tags || []}
            onSalvar={salvarTag}
            onExcluirTag={excluirTag}
          />
        </section>
      )}

      {modalDiaAberto && (
        <ModalDia
          dia={modalDiaAberto}
          metasDoDia={metasDoModal}
          rotinaDoDia={rotinaDoModal}
          tags={tags || []}
          onFechar={() => setModalDiaAberto(null)}
          onAdicionarTarefa={handleAdicionarTarefaDoModal}
          onAdicionarRotina={handleAdicionarRotinaDoModal}
          onMarcarFeita={marcarComoFeita}
          onExcluirMeta={handleExcluirMeta}
          onExcluirRotina={handleExcluirRotina}
        />
      )}
    </div>
  )
}

