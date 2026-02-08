import { useState, useEffect, useMemo } from 'react'
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { COR_SEM_TAG, uuid } from '../utils/storage'
import { useOrganizacaoStorage } from '../utils/useOrganizacaoStorage'
import { itemRotinaAplicaAoDia, PERIODICIDADE_OPCOES, descricaoPeriodicidade } from '../utils/rotinaPeriodicidade'
import Calendario from '../components/Calendario'
import ModalDia from '../components/ModalDia'
import DataBrasil from '../components/DataBrasil'
import GerenciarTags from '../components/GerenciarTags'
import './Organizacao.css'

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

export default function Organizacao() {
  const {
    data,
    setData,
    loading,
    error,
    storageMode,
    fileName,
    fileSupported,
    chooseExistingFile,
    chooseNewFile,
    switchToLocalStorage,
    clearError
  } = useOrganizacaoStorage()

  const [activeTab, setActiveTab] = useState('calendario')
  const [organizacaoSubTab, setOrganizacaoSubTab] = useState('metas')
  const [mesAtual, setMesAtual] = useState(new Date())
  const [diaSelecionado, setDiaSelecionado] = useState(new Date())
  const [modalDiaAberto, setModalDiaAberto] = useState(null)
  const [rotinaForm, setRotinaForm] = useState({
    titulo: '',
    duracao: 60,
    descricao: '',
    hora: '09:00',
    periodicidade: 'semanal',
    diasSemana: [new Date().getDay()],
    diaDoMes: new Date().getDate(),
    mes: new Date().getMonth() + 1,
    dataInicioAlternada: format(new Date(), 'yyyy-MM-dd'),
    tagIds: []
  })
  const [metaForm, setMetaForm] = useState({
    titulo: '',
    descricao: '',
    hora: '09:00',
    data: format(new Date(), 'yyyy-MM-dd'),
    prioridade: 'media',
    tagIds: []
  })

  // Ao selecionar um dia (ou abrir modal), atualiza o formulário
  useEffect(() => {
    const dia = modalDiaAberto || diaSelecionado
    setMetaForm(prev => ({ ...prev, data: format(dia, 'yyyy-MM-dd') }))
  }, [diaSelecionado, modalDiaAberto])

  if (loading || !data) {
    return (
      <div className="organizacao organizacao-loading">
        <p>Carregando organização…</p>
      </div>
    )
  }

  const { rotina, metas, tags } = data

  // Contagem e eventos por dia
  const { contagemPorDia, eventosPorDia } = useMemo(() => {
    const contagem = {}
    const eventos = {}
    const inicio = startOfMonth(mesAtual)
    const fim = endOfMonth(mesAtual)
    const dias = eachDayOfInterval({ start: inicio, end: fim })
    dias.forEach(dia => {
      const dataStr = format(dia, 'yyyy-MM-dd')
      const metasDia = metas.filter(m => m.data === dataStr)
      const rotinaDia = rotina.filter(r => itemRotinaAplicaAoDia(r, dia))

      contagem[dataStr] = {
        total: metasDia.length + rotinaDia.length,
        pendentes: metasDia.filter(m => !m.concluida).length
      }

      const lista = []
      metasDia.forEach(m => {
        const tit = m.titulo || ''
        const desc = m.descricao ? ' - ' + m.descricao : ''
        const texto = (m.hora ? m.hora + ' ' : '') + tit + desc || tit
        const tagCor = (m.tagIds || []).length > 0 && tags?.find(t => t.id === m.tagIds[0])
          ? tags.find(t => t.id === m.tagIds[0]).cor
          : COR_SEM_TAG
        lista.push({ hora: m.hora || '', texto: texto || tit, recorrente: false, cor: tagCor || COR_SEM_TAG })
      })
      rotinaDia.forEach(r => {
        const tit = r.titulo || r.materia || ''
        const desc = r.descricao ? ' - ' + r.descricao : ''
        const texto = (r.hora ? r.hora + ' ' : '') + tit + desc || tit
        const tagCor = (r.tagIds || []).length > 0 && tags?.find(t => t.id === r.tagIds[0])
          ? tags.find(t => t.id === r.tagIds[0]).cor
          : COR_SEM_TAG
        lista.push({ hora: r.hora || '', texto: texto || tit, recorrente: true, cor: tagCor || COR_SEM_TAG })
      })
      lista.sort((a, b) => (a.hora || '99:99').localeCompare(b.hora || '99:99'))
      eventos[dataStr] = lista
    })
    return { contagemPorDia: contagem, eventosPorDia: eventos }
  }, [mesAtual, metas, rotina, tags])

  const handleMudarMes = (delta) => {
    setMesAtual(prev => delta > 0 ? addMonths(prev, 1) : subMonths(prev, 1))
  }

  const handleCliqueDia = (dia) => {
    setDiaSelecionado(dia)
    setModalDiaAberto(dia)
  }

  const handleAdicionarTarefaDoModal = () => {
    setModalDiaAberto(null)
    setActiveTab('organizacao')
    setOrganizacaoSubTab('metas')
    setMetaForm(prev => ({ ...prev, data: format(diaSelecionado, 'yyyy-MM-dd') }))
  }

  const handleAdicionarRotinaDoModal = () => {
    setModalDiaAberto(null)
    setActiveTab('organizacao')
    setOrganizacaoSubTab('rotina')
    const dia = diaSelecionado.getDay()
    setRotinaForm(prev => ({
      ...prev,
      diasSemana: [dia],
      diaDoMes: diaSelecionado.getDate(),
      mes: diaSelecionado.getMonth() + 1,
      dataInicioAlternada: format(diaSelecionado, 'yyyy-MM-dd')
    }))
  }

  const handleAddRotina = (e) => {
    e.preventDefault()
    if (!rotinaForm.titulo.trim()) return

    const now = new Date().toISOString()
    const base = {
      id: uuid(),
      titulo: rotinaForm.titulo.trim(),
      duracao: rotinaForm.duracao,
      descricao: rotinaForm.descricao || '',
      hora: rotinaForm.hora || '',
      periodicidade: rotinaForm.periodicidade,
      tagIds: rotinaForm.tagIds || [],
      createdAt: now,
      updatedAt: now
    }

    const extra = {}
    if (rotinaForm.periodicidade === 'semanal') {
      extra.diasSemana = rotinaForm.diasSemana || []
      if (extra.diasSemana.length === 0) extra.diasSemana = [new Date().getDay()]
    }
    if (rotinaForm.periodicidade === 'mensal') extra.diaDoMes = rotinaForm.diaDoMes ?? 1
    if (rotinaForm.periodicidade === 'anual') {
      extra.mes = rotinaForm.mes ?? 1
      extra.diaDoMes = rotinaForm.diaDoMes ?? 1
    }
    if (rotinaForm.periodicidade === 'alternada') {
      extra.diaSemana = rotinaForm.diasSemana?.[0] ?? new Date().getDay()
      extra.dataInicioAlternada = rotinaForm.dataInicioAlternada || format(new Date(), 'yyyy-MM-dd')
    }

    const novoItem = { ...base, ...extra }

    setData(prev => ({
      ...prev,
      rotina: [...prev.rotina, novoItem]
    }))

    setRotinaForm({
      titulo: '',
      duracao: 60,
      descricao: '',
      hora: '09:00',
      periodicidade: 'semanal',
      diasSemana: [new Date().getDay()],
      diaDoMes: new Date().getDate(),
      mes: new Date().getMonth() + 1,
      dataInicioAlternada: format(new Date(), 'yyyy-MM-dd'),
      tagIds: []
    })
  }

  const handleAddMeta = (e) => {
    e.preventDefault()
    if (!metaForm.titulo.trim()) return

    const now = new Date().toISOString()
    const novaMeta = {
      id: uuid(),
      titulo: metaForm.titulo.trim(),
      descricao: metaForm.descricao || '',
      hora: metaForm.hora || '',
      data: metaForm.data,
      prioridade: metaForm.prioridade,
      concluida: false,
      tagIds: metaForm.tagIds || [],
      createdAt: now,
      updatedAt: now
    }

    setData(prev => ({
      ...prev,
      metas: [...prev.metas, novaMeta]
    }))

    setMetaForm(prev => ({
      titulo: '',
      descricao: '',
      hora: '09:00',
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

  const salvarTag = (id, nome, ehNova, cor = COR_SEM_TAG) => {
    if (ehNova) {
      setData(prev => ({ ...prev, tags: [...prev.tags, { id, nome, cor }] }))
    } else {
      setData(prev => ({
        ...prev,
        tags: prev.tags.map(t => t.id === id ? { ...t, nome, cor } : t)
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
  const rotinaDoModal = modalDiaAberto ? rotina.filter(r => itemRotinaAplicaAoDia(r, modalDiaAberto)) : []

  // Metas do mês atual para a visão calendário
  const inicioMes = startOfMonth(mesAtual)
  const fimMes = endOfMonth(mesAtual)
  const metasDoMes = useMemo(() => {
    return metas.filter(m => {
      const d = new Date(m.data + 'T12:00:00')
      return d >= inicioMes && d <= fimMes
    })
  }, [metas, mesAtual])

  const totalPlanejado = metasDoMes.length
  const totalConcluido = metasDoMes.filter(m => m.concluida).length

  // Filtro da lista (todas, concluídas, pendentes, ou por tag)
  const [filtroLista, setFiltroLista] = useState('todas')

  const metasFiltradas = useMemo(() => {
    if (filtroLista === 'todas') return metasDoMes
    if (filtroLista === 'concluidas') return metasDoMes.filter(m => m.concluida)
    if (filtroLista === 'pendentes') return metasDoMes.filter(m => !m.concluida)
    // Filtro por tag
    return metasDoMes.filter(m => (m.tagIds || []).includes(filtroLista))
  }, [metasDoMes, filtroLista])

  const irParaOrganizacao = () => {
    setActiveTab('organizacao')
  }

  return (
    <div className="organizacao">
      <header className="page-header">
        <h1>📋 Organização do Dia</h1>
        <p className="subtitle">Calendário, tarefas e metas para focar no que importa</p>
      </header>

      <div className="storage-bar">
        <div className="storage-info">
          {storageMode === 'file' ? (
            <>
              <span className="storage-icon" title="Salvando em arquivo">📁</span>
              <span className="storage-label">Arquivo: {fileName || '—'}</span>
            </>
          ) : (
            <>
              <span className="storage-icon" title="Salvando no navegador">💾</span>
              <span className="storage-label">Salvando no navegador</span>
            </>
          )}
        </div>
        <div className="storage-actions">
          {fileSupported && (
            <>
              {storageMode === 'file' ? (
                <>
                  <button type="button" className="btn-storage" onClick={chooseExistingFile} title="Abrir outro arquivo">
                    Trocar arquivo
                  </button>
                  <button type="button" className="btn-storage secundario" onClick={switchToLocalStorage} title="Voltar a salvar no navegador">
                    Voltar ao navegador
                  </button>
                </>
              ) : (
                <>
                  <button type="button" className="btn-storage" onClick={chooseExistingFile} title="Abrir arquivo existente">
                    Abrir arquivo
                  </button>
                  <button type="button" className="btn-storage secundario" onClick={chooseNewFile} title="Criar novo arquivo">
                    Novo arquivo
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>
      {error && (
        <div className="storage-error">
          {error}
          <button type="button" className="btn-dismiss" onClick={clearError}>×</button>
        </div>
      )}

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'calendario' ? 'active' : ''}`}
          onClick={() => setActiveTab('calendario')}
        >
          📅 Calendário
        </button>
        <button
          className={`tab ${activeTab === 'organizacao' ? 'active' : ''}`}
          onClick={() => setActiveTab('organizacao')}
        >
          📋 Organização
        </button>
        <button
          className={`tab ${activeTab === 'tags' ? 'active' : ''}`}
          onClick={() => setActiveTab('tags')}
        >
          🏷️ Tags
        </button>
      </div>

      {activeTab === 'calendario' && (
        <section className="section-calendario">
          <div className="metas-mes-resumo">
            <div className="resumo-card">
              <span className="resumo-label">Total planejado</span>
              <span className="resumo-valor">{totalPlanejado}</span>
            </div>
            <div className="resumo-card">
              <span className="resumo-label">Total concluído</span>
              <span className="resumo-valor concluido">{totalConcluido}</span>
            </div>
          </div>

          <Calendario
            mesAtual={mesAtual}
            onMudarMes={handleMudarMes}
            diaSelecionado={diaSelecionado}
            onSelecionarDia={handleCliqueDia}
            contagemPorDia={contagemPorDia}
            eventosPorDia={eventosPorDia}
          />

          <div className="lista-filtros">
            <span className="filtros-label">Filtrar:</span>
            <div className="filtros-buttons">
              <button
                type="button"
                className={`filtro-btn ${filtroLista === 'todas' ? 'active' : ''}`}
                onClick={() => setFiltroLista('todas')}
              >
                Todas
              </button>
              <button
                type="button"
                className={`filtro-btn ${filtroLista === 'concluidas' ? 'active' : ''}`}
                onClick={() => setFiltroLista('concluidas')}
              >
                Concluídas
              </button>
              <button
                type="button"
                className={`filtro-btn ${filtroLista === 'pendentes' ? 'active' : ''}`}
                onClick={() => setFiltroLista('pendentes')}
              >
                Pendentes
              </button>
              {(tags || []).map(tag => (
                <button
                  key={tag.id}
                  type="button"
                  className={`filtro-btn ${filtroLista === tag.id ? 'active' : ''}`}
                  onClick={() => setFiltroLista(tag.id)}
                >
                  {tag.nome}
                </button>
              ))}
            </div>
          </div>

          <div className="lista-calendario">
            {metasFiltradas.length === 0 ? (
              <div className="lista-vazia">
                <p>Nada para apresentar, deseja cadastrar?</p>
                <button type="button" className="btn-primary" onClick={irParaOrganizacao}>
                  Ir para Organização
                </button>
              </div>
            ) : (
              <ul>
                {metasFiltradas
                  .sort((a, b) => new Date(a.data) - new Date(b.data))
                  .map(meta => (
                    <li key={meta.id} className={`lista-item ${meta.concluida ? 'concluida' : ''}`}>
                      <span className="lista-item-data">{format(new Date(meta.data), "dd/MM", { locale: ptBR })}</span>
                      <span className="lista-item-titulo">{meta.titulo}</span>
                      <span className="lista-item-status">{meta.concluida ? '✓' : '○'}</span>
                      {meta.tagIds?.length > 0 && (
                        <span className="lista-item-tags">
                          {meta.tagIds.map(tid => (
                            <span key={tid} className="tag-pill">{tags?.find(t => t.id === tid)?.nome || tid}</span>
                          ))}
                        </span>
                      )}
                      <div className="lista-item-acoes">
                        {!meta.concluida && (
                          <button type="button" className="btn-feita-sm" onClick={() => marcarComoFeita(meta.id)}>Feita</button>
                        )}
                        <button type="button" className="btn-excluir-sm" onClick={() => handleExcluirMeta(meta.id)}>×</button>
                      </div>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {activeTab === 'organizacao' && (
        <section className="section-organizacao">
          <div className="organizacao-preview">
            <h3>Preview do mês</h3>
            <div className="calendario-preview">
              <Calendario
                mesAtual={mesAtual}
                onMudarMes={handleMudarMes}
                diaSelecionado={diaSelecionado}
                onSelecionarDia={handleCliqueDia}
                contagemPorDia={contagemPorDia}
            eventosPorDia={eventosPorDia}
              />
            </div>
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
          </div>

          <div className="organizacao-subtabs">
            <button
              className={`subtab ${organizacaoSubTab === 'metas' ? 'active' : ''}`}
              onClick={() => setOrganizacaoSubTab('metas')}
            >
              🎯 Tarefas
            </button>
            <button
              className={`subtab ${organizacaoSubTab === 'rotina' ? 'active' : ''}`}
              onClick={() => setOrganizacaoSubTab('rotina')}
            >
              🔄 Rotina
            </button>
          </div>

          {organizacaoSubTab === 'metas' && (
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
            <div className="form-row-inline">
              <div className="form-group">
                <label className="form-label">Horário</label>
                <input
                  type="time"
                  value={metaForm.hora || '09:00'}
                  onChange={e => setMetaForm(prev => ({ ...prev, hora: e.target.value }))}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Tags (opcional, Ctrl+clique para várias)</label>
              <select
                multiple
                value={metaForm.tagIds || []}
                onChange={e => {
                  const selecionados = Array.from(e.target.selectedOptions, opt => opt.value)
                  setMetaForm(prev => ({ ...prev, tagIds: selecionados }))
                }}
                className="select-multiplo"
              >
                {(tags || []).map(tag => (
                  <option key={tag.id} value={tag.id}>{tag.nome}</option>
                ))}
              </select>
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

          {organizacaoSubTab === 'rotina' && (
        <section className="section-rotina">
          <form onSubmit={handleAddRotina} className="form-card">
            <h3>Item da rotina (fluxo de repetição)</h3>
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
            <div className="form-group">
              <label className="form-label">Horário</label>
              <input
                type="time"
                value={rotinaForm.hora || '09:00'}
                onChange={e => setRotinaForm(prev => ({ ...prev, hora: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Periodicidade</label>
              <select
                value={rotinaForm.periodicidade}
                onChange={e => setRotinaForm(prev => ({ ...prev, periodicidade: e.target.value }))}
              >
                {PERIODICIDADE_OPCOES.map(op => (
                  <option key={op.value} value={op.value}>{op.label}</option>
                ))}
              </select>
            </div>

            {rotinaForm.periodicidade === 'semanal' && (
              <div className="form-group">
                <label className="form-label">Dias da semana (Ctrl+clique para vários)</label>
                <select
                  multiple
                  value={(rotinaForm.diasSemana || []).map(String)}
                  onChange={e => {
                    const selecionados = Array.from(e.target.selectedOptions, opt => parseInt(opt.value))
                    setRotinaForm(prev => ({ ...prev, diasSemana: selecionados.sort((a, b) => a - b) }))
                  }}
                  className="select-multiplo"
                >
                  {DIAS_SEMANA.map((dia, i) => (
                    <option key={i} value={i}>{dia}</option>
                  ))}
                </select>
              </div>
            )}

            {rotinaForm.periodicidade === 'mensal' && (
              <div className="form-group">
                <label className="form-label">Dia do mês (1-31)</label>
                <select
                  value={rotinaForm.diaDoMes}
                  onChange={e => setRotinaForm(prev => ({ ...prev, diaDoMes: parseInt(e.target.value) }))}
                >
                  {Array.from({ length: 31 }, (_, i) => i + 1).map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            )}

            {rotinaForm.periodicidade === 'anual' && (
              <div className="form-row-inline">
                <div className="form-group">
                  <label className="form-label">Dia</label>
                  <select
                    value={rotinaForm.diaDoMes}
                    onChange={e => setRotinaForm(prev => ({ ...prev, diaDoMes: parseInt(e.target.value) }))}
                  >
                    {Array.from({ length: 31 }, (_, i) => i + 1).map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Mês</label>
                  <select
                    value={rotinaForm.mes}
                    onChange={e => setRotinaForm(prev => ({ ...prev, mes: parseInt(e.target.value) }))}
                  >
                    {MESES.map((m, i) => (
                      <option key={i} value={i + 1}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {rotinaForm.periodicidade === 'alternada' && (
              <div className="form-row-inline">
                <div className="form-group">
                  <label className="form-label">Dia da semana</label>
                  <select
                    value={rotinaForm.diasSemana?.[0] ?? 0}
                    onChange={e => setRotinaForm(prev => ({
                      ...prev,
                      diasSemana: [parseInt(e.target.value)]
                    }))}
                  >
                    {DIAS_SEMANA.map((dia, i) => (
                      <option key={i} value={i}>{dia}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Data início do ciclo</label>
                  <input
                    type="date"
                    value={rotinaForm.dataInicioAlternada}
                    onChange={e => setRotinaForm(prev => ({ ...prev, dataInicioAlternada: e.target.value }))}
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Tags (opcional, Ctrl+clique para várias)</label>
              <select
                multiple
                value={rotinaForm.tagIds || []}
                onChange={e => {
                  const selecionados = Array.from(e.target.selectedOptions, opt => opt.value)
                  setRotinaForm(prev => ({ ...prev, tagIds: selecionados }))
                }}
                className="select-multiplo"
              >
                {(tags || []).map(tag => (
                  <option key={tag.id} value={tag.id}>{tag.nome}</option>
                ))}
              </select>
            </div>
            <div className="form-row-inline">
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

          <div className="rotina-lista">
            <h3>Itens da rotina</h3>
            {rotina.length === 0 ? (
              <p className="empty-state">Nenhum item na rotina. Adicione acima!</p>
            ) : (
              <ul className="rotina-lista-itens">
                {rotina.map(r => (
                  <li key={r.id} className="rotina-item">
                    <div className="rotina-item-info">
                      <span className="rotina-titulo">{r.titulo || r.materia}</span>
                      <span className="rotina-periodo-badge">{descricaoPeriodicidade(r)}</span>
                      <span className="rotina-duracao">{r.duracao} min</span>
                      {r.descricao && <span className="rotina-desc">{r.descricao}</span>}
                      {r.tagIds?.length > 0 && (
                        <div className="rotina-tags">
                          {r.tagIds.map(tid => (
                            <span key={tid} className="tag-pill">{tags?.find(t => t.id === tid)?.nome || tid}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <button className="btn-excluir-sm" onClick={() => handleExcluirRotina(r.id)}>×</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
          )}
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

