import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import DateInputCalendario from './DateInputCalendario'
import TimeRangeInput from './TimeRangeInput'
import ToggleSwitch from './ToggleSwitch'
import { PERIODICIDADE_OPCOES } from '../utils/rotinaPeriodicidade'
import './PainelAtalhoCadastro.css'

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export default function PainelAtalhoCadastro({
  dia,
  form,
  setForm,
  onSalvar,
  onDescartar,
  onExpandir,
  tags = []
}) {
  const tornarRecorrente = form.tornarRecorrente ?? false
  const diaInteiro = form.diaInteiro ?? false
  const horaInicio = form.horaInicio ?? form.hora ?? '08:00'
  const horaFim = form.horaFim ?? '08:30'

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.titulo?.trim()) return
    onSalvar(form, tornarRecorrente)
    onDescartar()
  }

  const handleTimeRangeChange = ({ horaInicio: hi, horaFim: hf }) => {
    setForm(prev => ({ ...prev, horaInicio: hi, horaFim: hf, hora: hi }))
  }

  return (
    <div className="painel-atalho-overlay" onClick={onDescartar}>
      <div className="painel-atalho" onClick={e => e.stopPropagation()}>
        <div className="painel-atalho-header">
          <div className="painel-atalho-acoes-topo">
            <span className="painel-atalho-dia">
              {format(dia, "EEEE, dd/MM/yyyy", { locale: ptBR })}
            </span>
            <div className="painel-atalho-botoes-header">
              <button
                type="button"
                className="btn-expandir"
                onClick={onExpandir}
                title="Abrir na tela de Organização"
              >
                ↗
              </button>
              <button type="button" className="btn-descartar" onClick={onDescartar} title="Descartar">
                🗑 Descartar
              </button>
            </div>
          </div>
        </div>

        <div className="painel-atalho-body">
          <form onSubmit={handleSubmit} className="painel-form">
            <input
              type="text"
              placeholder="Adicionar um título"
              value={form.titulo || ''}
              onChange={e => setForm(prev => ({ ...prev, titulo: e.target.value }))}
              required
            />
            <input
              type="text"
              placeholder="Detalhes (opcional)"
              value={form.descricao || ''}
              onChange={e => setForm(prev => ({ ...prev, descricao: e.target.value }))}
            />

            <div className="painel-form-row painel-form-datetime">
              <div className="painel-form-group">
                <label><span className="icon-datetime">📅</span> Data</label>
                <DateInputCalendario
                  value={form.data}
                  onChange={v => setForm(prev => ({ ...prev, data: v }))}
                />
              </div>
              {!diaInteiro && (
                <div className="painel-form-group">
                  <label><span className="icon-datetime">🕐</span> Horário</label>
                  <TimeRangeInput
                    horaInicio={horaInicio}
                    horaFim={horaFim}
                    onChange={handleTimeRangeChange}
                  />
                </div>
              )}
            </div>

            <div className="painel-form-row painel-form-toggles">
              <ToggleSwitch
                checked={tornarRecorrente}
                onChange={v => setForm(prev => ({ ...prev, tornarRecorrente: v }))}
                label="Tornar recorrente"
              />
              <ToggleSwitch
                checked={diaInteiro}
                onChange={v => setForm(prev => ({ ...prev, diaInteiro: v }))}
                label="Dia inteiro"
              />
            </div>

            {tornarRecorrente && (
              <>
                <div className="painel-form-group">
                  <label>Periodicidade</label>
                  <select
                    value={form.periodicidade || 'semanal'}
                    onChange={e => setForm(prev => ({ ...prev, periodicidade: e.target.value }))}
                  >
                    {PERIODICIDADE_OPCOES.map(op => (
                      <option key={op.value} value={op.value}>{op.label}</option>
                    ))}
                  </select>
                </div>
                {form.periodicidade === 'semanal' && (
                  <div className="painel-form-group">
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
                  <div className="painel-form-group">
                    <label>Dia do mês</label>
                    <select
                      value={form.diaDoMes ?? 1}
                      onChange={e => setForm(prev => ({ ...prev, diaDoMes: parseInt(e.target.value) }))}
                    >
                      {Array.from({ length: 31 }, (_, i) => i + 1).map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                )}
                {form.periodicidade === 'anual' && (
                  <div className="painel-form-row">
                    <div className="painel-form-group">
                      <label>Dia</label>
                      <select
                        value={form.diaDoMes ?? 1}
                        onChange={e => setForm(prev => ({ ...prev, diaDoMes: parseInt(e.target.value) }))}
                      >
                        {Array.from({ length: 31 }, (_, i) => i + 1).map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                    <div className="painel-form-group">
                      <label>Mês</label>
                      <select
                        value={form.mes ?? 1}
                        onChange={e => setForm(prev => ({ ...prev, mes: parseInt(e.target.value) }))}
                      >
                        {['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'].map((m, i) => (
                          <option key={i} value={i + 1}>{m}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
                {form.periodicidade === 'alternada' && (
                  <div className="painel-form-row">
                    <div className="painel-form-group">
                      <label>Dia da semana</label>
                      <select
                        value={form.diasSemana?.[0] ?? 0}
                        onChange={e => setForm(prev => ({ ...prev, diasSemana: [parseInt(e.target.value)] }))}
                      >
                        {DIAS_SEMANA.map((n, i) => (
                          <option key={i} value={i}>{n}</option>
                        ))}
                      </select>
                    </div>
                    <div className="painel-form-group">
                      <label>Início do ciclo</label>
                      <input
                        type="date"
                        value={form.dataInicioAlternada || ''}
                        onChange={e => setForm(prev => ({ ...prev, dataInicioAlternada: e.target.value }))}
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {!tornarRecorrente && (
              <div className="painel-form-group">
                <label>Prioridade</label>
                <select value={form.prioridade || 'media'} onChange={e => setForm(prev => ({ ...prev, prioridade: e.target.value }))}>
                  <option value="baixa">Baixa</option>
                  <option value="media">Média</option>
                  <option value="alta">Alta</option>
                </select>
              </div>
            )}
            <div className="painel-form-group">
              <label>Tags (opcional)</label>
              <select
                multiple
                value={form.tagIds || []}
                onChange={e => {
                  const sel = Array.from(e.target.selectedOptions, opt => opt.value)
                  setForm(prev => ({ ...prev, tagIds: sel }))
                }}
                className="select-multiplo"
              >
                {tags.map(t => (
                  <option key={t.id} value={t.id}>{t.nome}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn-salvar">Salvar</button>
          </form>
        </div>
      </div>
    </div>
  )
}
