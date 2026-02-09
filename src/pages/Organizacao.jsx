import { useState, useEffect, useMemo } from 'react'
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { COR_SEM_TAG, uuid } from '../utils/storage'
import { useOrganizacaoStorage } from '../utils/useOrganizacaoStorage'
import { itemRotinaAplicaAoDia, PERIODICIDADE_OPCOES, descricaoPeriodicidade } from '../utils/rotinaPeriodicidade'
import Calendario from '../components/Calendario'
import ModalDia from '../components/ModalDia'
import ModalAtividadeDetalhe from '../components/ModalAtividadeDetalhe'
import PainelAtalhoCadastro from '../components/PainelAtalhoCadastro'
import DataBrasil from '../components/DataBrasil'
import DateInputCalendario from '../components/DateInputCalendario'
import TimeInput24 from '../components/TimeInput24'
import TimeRangeInput from '../components/TimeRangeInput'
import ToggleSwitch from '../components/ToggleSwitch'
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
    chooseSavesFolder,
    chooseExistingFile,
    chooseNewFile,
    switchToLocalStorage,
    clearError
  } = useOrganizacaoStorage()

  const [activeTab, setActiveTab] = useState('calendario')
  const [mesAtual, setMesAtual] = useState(new Date())
  const [atividadeDetalhe, setAtividadeDetalhe] = useState(null)
  const [diaSelecionado, setDiaSelecionado] = useState(new Date())
  const [modalDiaAberto, setModalDiaAberto] = useState(null)
  const [atalhoAberto, setAtalhoAberto] = useState(false)
  const getFormInicial = (dia = new Date()) => ({
    titulo: '',
    descricao: '',
    data: format(dia, 'yyyy-MM-dd'),
    diaInteiro: false,
    horaInicio: '08:00',
    horaFim: '08:30',
    hora: '08:00',
    tornarRecorrente: false,
    periodicidade: 'semanal',
    diasSemana: [dia.getDay()],
    diaDoMes: dia.getDate(),
    mes: dia.getMonth() + 1,
    dataInicioAlternada: format(dia, 'yyyy-MM-dd'),
    tagIds: [],
    prioridade: 'media'
  })
  const [form, setForm] = useState(getFormInicial())
  const [filtroLista, setFiltroLista] = useState('todas')

  // Ao selecionar um dia (ou abrir modal), atualiza a data do formulário
  useEffect(() => {
    const dia = modalDiaAberto || diaSelecionado
    setForm(prev => ({ ...prev, data: format(dia, 'yyyy-MM-dd') }))
  }, [diaSelecionado, modalDiaAberto])

  const { rotina = [], metas = [], tags = [] } = data || {}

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
      const rotinaDia = rotina.filter(r => {
        if (!itemRotinaAplicaAoDia(r, dia)) return false
        if (r.excluidaAPartirDe && dataStr >= r.excluidaAPartirDe) return false
        if ((r.excluirEmDatas || []).includes(dataStr)) return false
        return true
      })

      contagem[dataStr] = {
        total: metasDia.length + rotinaDia.length,
        pendentes: metasDia.filter(m => !m.concluida).length
      }

      const lista = []
      metasDia.forEach(m => {
        const tit = m.titulo || ''
        const desc = m.descricao ? ' - ' + m.descricao : ''
        const horaStr = m.diaInteiro ? '' : (m.horaFim ? `${m.hora || m.horaInicio || ''} até ${m.horaFim}` : (m.hora || m.horaInicio || ''))
        const texto = (horaStr ? horaStr + ' ' : '') + tit + desc || tit
        const tagCor = (m.tagIds || []).length > 0 && tags?.find(t => t.id === m.tagIds[0])
          ? tags.find(t => t.id === m.tagIds[0]).cor
          : COR_SEM_TAG
        lista.push({ hora: m.hora || m.horaInicio || '', texto: texto || tit, recorrente: false, cor: tagCor || COR_SEM_TAG, tipo: 'meta', item: m })
      })
      rotinaDia.forEach(r => {
        const tit = r.titulo || r.materia || ''
        const desc = r.descricao ? ' - ' + r.descricao : ''
        const horaStr = r.diaInteiro ? '' : (r.horaFim ? `${r.hora || r.horaInicio || ''} até ${r.horaFim}` : (r.hora || r.horaInicio || ''))
        const texto = (horaStr ? horaStr + ' ' : '') + tit + desc || tit
        const tagCor = (r.tagIds || []).length > 0 && tags?.find(t => t.id === r.tagIds[0])
          ? tags.find(t => t.id === r.tagIds[0]).cor
          : COR_SEM_TAG
        lista.push({ hora: r.hora || r.horaInicio || '', texto: texto || tit, recorrente: true, cor: tagCor || COR_SEM_TAG, tipo: 'rotina', item: r })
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
    if (diaSelecionado && format(dia, 'yyyy-MM-dd') === format(diaSelecionado, 'yyyy-MM-dd')) {
      setAtalhoAberto(true)
      setForm(getFormInicial(dia))
    } else {
      setDiaSelecionado(dia)
    }
  }

  const handleDuploCliqueDia = (dia) => {
    setDiaSelecionado(dia)
    setAtalhoAberto(true)
    setForm(getFormInicial(dia))
  }

  const handleCliqueEvento = (ev) => {
    if (ev.item) setAtividadeDetalhe(ev)
  }

  const handleAdicionarDoModal = (tornarRecorrente = false) => {
    setModalDiaAberto(null)
    setActiveTab('organizacao')
    setForm(prev => ({
      ...getFormInicial(diaSelecionado),
      tornarRecorrente,
      diasSemana: [diaSelecionado.getDay()],
      diaDoMes: diaSelecionado.getDate(),
      mes: diaSelecionado.getMonth() + 1,
      dataInicioAlternada: format(diaSelecionado, 'yyyy-MM-dd')
    }))
  }

  const minutosEntre = (inicio, fim) => {
    const [h1, m1] = (inicio || '00:00').split(':').map(Number)
    const [h2, m2] = (fim || '00:00').split(':').map(Number)
    return Math.max(0, (h2 * 60 + m2) - (h1 * 60 + m1))
  }

  const handleSalvarAtividade = (formData, tornarRecorrente) => {
    if (tornarRecorrente) {
      handleAddRotina(formData)
    } else {
      handleAddMeta(formData)
    }
  }

  const handleAddRotina = (formData) => {
    if (!formData.titulo?.trim()) return

    const now = new Date().toISOString()
    const hoje = format(new Date(), 'yyyy-MM-dd')
    const duracao = formData.diaInteiro ? 0 : minutosEntre(formData.horaInicio || formData.hora, formData.horaFim) || 60
    const hora = formData.diaInteiro ? '' : (formData.horaInicio || formData.hora || '')
    const horaFim = formData.diaInteiro ? '' : (formData.horaFim || '')

    const base = {
      id: uuid(),
      titulo: formData.titulo.trim(),
      duracao: duracao || 60,
      descricao: formData.descricao || '',
      hora,
      horaFim: duracao ? horaFim : '',
      diaInteiro: formData.diaInteiro || false,
      periodicidade: formData.periodicidade || 'semanal',
      tagIds: formData.tagIds || [],
      dataInicio: formData.data || hoje,
      createdAt: now,
      updatedAt: now
    }

    const extra = {}
    if (base.periodicidade === 'semanal') {
      extra.diasSemana = formData.diasSemana || []
      if (extra.diasSemana.length === 0) extra.diasSemana = [new Date().getDay()]
    }
    if (base.periodicidade === 'mensal') extra.diaDoMes = formData.diaDoMes ?? 1
    if (base.periodicidade === 'anual') {
      extra.mes = formData.mes ?? 1
      extra.diaDoMes = formData.diaDoMes ?? 1
    }
    if (base.periodicidade === 'alternada') {
      extra.diaSemana = formData.diasSemana?.[0] ?? new Date().getDay()
      extra.dataInicioAlternada = formData.dataInicioAlternada || format(new Date(), 'yyyy-MM-dd')
    }

    const novoItem = { ...base, ...extra }

    setData(prev => ({
      ...prev,
      rotina: [...prev.rotina, novoItem]
    }))

    setForm(getFormInicial())
  }

  const handleAddMeta = (formData) => {
    if (!formData.titulo?.trim()) return

    const hora = formData.diaInteiro ? '' : (formData.horaInicio || formData.hora || '')
    const now = new Date().toISOString()
    const novaMeta = {
      id: uuid(),
      titulo: formData.titulo.trim(),
      descricao: formData.descricao || '',
      hora,
      horaInicio: formData.horaInicio,
      horaFim: formData.horaFim,
      diaInteiro: formData.diaInteiro || false,
      data: formData.data,
      prioridade: formData.prioridade || 'media',
      concluida: false,
      tagIds: formData.tagIds || [],
      createdAt: now,
      updatedAt: now
    }

    setData(prev => ({
      ...prev,
      metas: [...prev.metas, novaMeta]
    }))

    setForm(getFormInicial())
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

  const handleExcluirRotina = (id, confirmar = true) => {
    if (confirmar && !window.confirm('Tem certeza que deseja excluir esta rotina?')) return
    setData(prev => ({ ...prev, rotina: prev.rotina.filter(r => r.id !== id) }))
  }

  const handleExcluirRotinaAPartirDe = (id, dataPartir) => {
    setData(prev => ({
      ...prev,
      rotina: prev.rotina.map(r =>
        r.id === id ? { ...r, excluidaAPartirDe: dataPartir } : r
      )
    }))
  }

  const handleExcluirRotinaEventoEspecifico = (id, dataStr) => {
    setData(prev => ({
      ...prev,
      rotina: prev.rotina.map(r => {
        if (r.id !== id) return r
        const datas = [...(r.excluirEmDatas || []), dataStr].sort()
        return { ...r, excluirEmDatas: datas }
      })
    }))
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

  const toggleTagNoForm = (tagId) => {
    setForm(prev => {
      const ids = prev.tagIds || []
      const novo = ids.includes(tagId) ? ids.filter(id => id !== tagId) : [...ids, tagId]
      return { ...prev, tagIds: novo }
    })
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

  const isLoading = loading || !data

  return (
    <div className={`organizacao ${isLoading ? 'organizacao-loading' : ''}`}>
      {isLoading ? (
        <p>Carregando organização…</p>
      ) : (
        <>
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
                  <button type="button" className="btn-storage" onClick={chooseSavesFolder} title="Usar pasta Saves (padrão para metas e organização)">
                    Usar pasta Saves
                  </button>
                  <button type="button" className="btn-storage secundario" onClick={chooseExistingFile} title="Abrir arquivo existente">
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
            onCliqueDia={handleCliqueDia}
            onDuploCliqueDia={handleDuploCliqueDia}
            onCliqueEvento={handleCliqueEvento}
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

          <section className="section-organizacao-unificada">
            <form onSubmit={(e) => { e.preventDefault(); handleSalvarAtividade(form, form.tornarRecorrente) }} className="form-card form-unificado">
              <h3>Nova tarefa ou rotina</h3>
              <input
                type="text"
                placeholder="O que você precisa fazer?"
                value={form.titulo}
                onChange={e => setForm(prev => ({ ...prev, titulo: e.target.value }))}
                required
              />
              <input
                type="text"
                placeholder="Detalhes (opcional)"
                value={form.descricao}
                onChange={e => setForm(prev => ({ ...prev, descricao: e.target.value }))}
              />
              <div className="form-row-inline form-datetime-row">
                <div className="form-group">
                  <label>📅 Data</label>
                  <DateInputCalendario value={form.data} onChange={v => setForm(prev => ({ ...prev, data: v }))} />
                </div>
                {!form.diaInteiro && (
                  <div className="form-group">
                    <label>🕐 Horário</label>
                    <TimeRangeInput
                      horaInicio={form.horaInicio || form.hora || '08:00'}
                      horaFim={form.horaFim || '08:30'}
                      onChange={({ horaInicio: hi, horaFim: hf }) => setForm(prev => ({ ...prev, horaInicio: hi, horaFim: hf, hora: hi }))}
                    />
                  </div>
                )}
              </div>
              <div className="form-row-inline form-toggles-row">
                <ToggleSwitch
                  checked={form.tornarRecorrente || false}
                  onChange={v => setForm(prev => ({ ...prev, tornarRecorrente: v }))}
                  label="Tornar recorrente"
                />
                <ToggleSwitch
                  checked={form.diaInteiro || false}
                  onChange={v => setForm(prev => ({ ...prev, diaInteiro: v }))}
                  label="Dia inteiro"
                />
              </div>
              {form.tornarRecorrente && (
                <>
                  <div className="form-group">
                    <label>Periodicidade</label>
                    <select value={form.periodicidade || 'semanal'} onChange={e => setForm(prev => ({ ...prev, periodicidade: e.target.value }))}>
                      {PERIODICIDADE_OPCOES.map(op => <option key={op.value} value={op.value}>{op.label}</option>)}
                    </select>
                  </div>
                  {form.periodicidade === 'semanal' && (
                    <div className="form-group">
                      <label>Dias da semana</label>
                      <div className="dias-semana-checkboxes">
                        {DIAS_SEMANA.map((nome, i) => (
                          <label key={i} className="dia-checkbox">
                            <input
                              type="checkbox"
                              checked={(form.diasSemana || []).includes(i)}
                              onChange={e => {
                                const atual = form.diasSemana || []
                                const novo = e.target.checked
                                  ? [...atual, i].sort((a, b) => a - b)
                                  : atual.filter(d => d !== i)
                                setForm(prev => ({ ...prev, diasSemana: novo }))
                              }}
                            />
                            <span>{nome}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                  {form.periodicidade === 'mensal' && (
                    <div className="form-group">
                      <label>Dia do mês</label>
                      <select value={form.diaDoMes ?? 1} onChange={e => setForm(prev => ({ ...prev, diaDoMes: parseInt(e.target.value) }))}>
                        {Array.from({ length: 31 }, (_, i) => i + 1).map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                  )}
                  {form.periodicidade === 'anual' && (
                    <div className="form-row-inline">
                      <div className="form-group">
                        <label>Dia</label>
                        <select value={form.diaDoMes ?? 1} onChange={e => setForm(prev => ({ ...prev, diaDoMes: parseInt(e.target.value) }))}>
                          {Array.from({ length: 31 }, (_, i) => i + 1).map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Mês</label>
                        <select value={form.mes ?? 1} onChange={e => setForm(prev => ({ ...prev, mes: parseInt(e.target.value) }))}>
                          {MESES.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
                        </select>
                      </div>
                    </div>
                  )}
                  {form.periodicidade === 'alternada' && (
                    <div className="form-row-inline">
                      <div className="form-group">
                        <label>Dia da semana</label>
                        <select value={form.diasSemana?.[0] ?? 0} onChange={e => setForm(prev => ({ ...prev, diasSemana: [parseInt(e.target.value)] }))}>
                          {DIAS_SEMANA.map((d, i) => <option key={i} value={i}>{d}</option>)}
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Início do ciclo</label>
                        <input type="date" value={form.dataInicioAlternada || ''} onChange={e => setForm(prev => ({ ...prev, dataInicioAlternada: e.target.value }))} />
                      </div>
                    </div>
                  )}
                </>
              )}
              {!form.tornarRecorrente && (
                <div className="form-group">
                  <label>Prioridade</label>
                  <select value={form.prioridade || 'media'} onChange={e => setForm(prev => ({ ...prev, prioridade: e.target.value }))}>
                    <option value="baixa">Baixa</option>
                    <option value="media">Média</option>
                    <option value="alta">Alta</option>
                  </select>
                </div>
              )}
              <div className="form-group">
                <label>Tags (opcional)</label>
                <select multiple value={form.tagIds || []} onChange={e => setForm(prev => ({ ...prev, tagIds: Array.from(e.target.selectedOptions, opt => opt.value) }))} className="select-multiplo">
                  {(tags || []).map(tag => <option key={tag.id} value={tag.id}>{tag.nome}</option>)}
                </select>
              </div>
              <button type="submit" className="btn-primary">Adicionar</button>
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

      {atalhoAberto && diaSelecionado && (
        <PainelAtalhoCadastro
          dia={diaSelecionado}
          form={form}
          setForm={setForm}
          onSalvar={handleSalvarAtividade}
          onDescartar={() => setAtalhoAberto(false)}
          onExpandir={() => {
            setAtalhoAberto(false)
            setActiveTab('organizacao')
            setForm(prev => ({ ...getFormInicial(diaSelecionado), ...prev, data: format(diaSelecionado, 'yyyy-MM-dd') }))
          }}
          tags={tags || []}
        />
      )}
      {modalDiaAberto && (
        <ModalDia
          dia={modalDiaAberto}
          metasDoDia={metasDoModal}
          rotinaDoDia={rotinaDoModal}
          tags={tags || []}
          onFechar={() => setModalDiaAberto(null)}
          onAdicionarTarefa={() => handleAdicionarDoModal(false)}
          onAdicionarRotina={() => handleAdicionarDoModal(true)}
          onMarcarFeita={marcarComoFeita}
          onExcluirMeta={handleExcluirMeta}
          onExcluirRotina={handleExcluirRotina}
          onAbrirDetalheRotina={(atividade) => {
            setModalDiaAberto(null)
            setAtividadeDetalhe(atividade)
          }}
        />
      )}
      {atividadeDetalhe && (
        <ModalAtividadeDetalhe
          atividade={atividadeDetalhe}
          tags={tags || []}
          onFechar={() => setAtividadeDetalhe(null)}
          onMarcarFeita={(id) => { marcarComoFeita(id); setAtividadeDetalhe(null) }}
          onExcluir={(payload) => {
            if (payload.tipo === 'meta') {
              handleExcluirMeta(payload.id)
            } else if (payload.tipo === 'rotina') {
              if (payload.opcao === 'rotina') {
                handleExcluirRotinaAPartirDe(payload.id, payload.dataDia)
              } else {
                handleExcluirRotinaEventoEspecifico(payload.id, payload.dataDia)
              }
            }
            setAtividadeDetalhe(null)
          }}
        />
      )}
        </>
      )}
    </div>
  )
}

