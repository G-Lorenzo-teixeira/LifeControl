import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'
import { getFinancas, saveFinancas } from '../utils/storage'
import './Financas.css'

const CATEGORIAS_GASTOS = [
  'Alimentação', 'Transporte', 'Moradia', 'Lazer', 'Saúde', 'Educação', 'Outros'
]
const CATEGORIAS_ENTRADA = ['Salário', 'Freelance', 'Investimentos', 'Outros']

export default function Financas() {
  const [data, setData] = useState(getFinancas())
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    descricao: '',
    valor: '',
    tipo: 'saida',
    categoria: 'Alimentação',
    data: format(new Date(), 'yyyy-MM-dd')
  })

  useEffect(() => {
    saveFinancas(data)
  }, [data])

  const transacoes = data.transacoes || []
  const saldoInicial = data.saldoInicial ?? 0
  const saldoAtual = transacoes.reduce((acc, t) => {
    return t.tipo === 'entrada' ? acc + t.valor : acc - t.valor
  }, saldoInicial)

  const handleSaldoInicial = (e) => {
    e.preventDefault()
    const valor = parseFloat(e.target.saldo.value)
    if (!isNaN(valor)) {
      setData(prev => ({ ...prev, saldoInicial: valor }))
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const valor = parseFloat(form.valor)
    if (!form.descricao || isNaN(valor) || valor <= 0) return

    const novaTransacao = {
      id: Date.now(),
      ...form,
      valor,
      data: form.data
    }

    setData(prev => ({
      ...prev,
      transacoes: [novaTransacao, ...prev.transacoes]
    }))

    setForm({
      descricao: '',
      valor: '',
      tipo: 'saida',
      categoria: 'Alimentação',
      data: format(new Date(), 'yyyy-MM-dd')
    })
    setShowForm(false)
  }

  const handleExcluir = (id) => {
    if (confirm('Excluir esta transação?')) {
      setData(prev => ({
        ...prev,
        transacoes: prev.transacoes.filter(t => t.id !== id)
      }))
    }
  }

  // Dados para gráfico de pizza - gastos por categoria
  const gastosPorCategoria = CATEGORIAS_GASTOS.map(cat => {
    const total = transacoes
      .filter(t => t.tipo === 'saida' && t.categoria === cat)
      .reduce((acc, t) => acc + t.valor, 0)
    return { name: cat, value: total, valor: total }
  }).filter(d => d.value > 0)

  // Dados para gráfico de barras - últimos 7 dias
  const ultimos7Dias = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const dataStr = format(d, 'yyyy-MM-dd')
    const entradas = transacoes
      .filter(t => t.tipo === 'entrada' && t.data === dataStr)
      .reduce((acc, t) => acc + t.valor, 0)
    const saidas = transacoes
      .filter(t => t.tipo === 'saida' && t.data === dataStr)
      .reduce((acc, t) => acc + t.valor, 0)
    return {
      dia: format(d, 'dd/MM', { locale: ptBR }),
      Entradas: entradas,
      Saídas: saidas
    }
  })

  const COLORS = ['#DB2813', '#FFE600', '#00D9FF', '#22c55e', '#8b5cf6', '#f97316', '#ec4899']

  return (
    <div className="financas">
      <header className="page-header">
        <h1>💰 Finanças</h1>
        <p className="subtitle">Controle seus gastos e receitas</p>
      </header>

      <div className="saldo-section">
        <div className="saldo-card">
          <h3>Saldo Atual</h3>
          <p className={`saldo-valor ${saldoAtual >= 0 ? 'positivo' : 'negativo'}`}>
            R$ {saldoAtual.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <form onSubmit={handleSaldoInicial} className="saldo-form">
          <input
            type="number"
            name="saldo"
            step="0.01"
            placeholder="Saldo inicial"
            defaultValue={saldoInicial}
          />
          <button type="submit">Atualizar</button>
        </form>
      </div>

      <div className="actions-bar">
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancelar' : '+ Nova Transação'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="form-transacao">
          <div className="form-row">
            <select
              value={form.tipo}
              onChange={e => {
                setForm(prev => ({
                  ...prev,
                  tipo: e.target.value,
                  categoria: e.target.value === 'entrada' ? 'Salário' : 'Alimentação'
                }))
              }}
            >
              <option value="entrada">Entrada</option>
              <option value="saida">Saída</option>
            </select>
            <select
              value={form.categoria}
              onChange={e => setForm(prev => ({ ...prev, categoria: e.target.value }))}
            >
              {(form.tipo === 'entrada' ? CATEGORIAS_ENTRADA : CATEGORIAS_GASTOS).map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <input
              type="text"
              placeholder="Descrição"
              value={form.descricao}
              onChange={e => setForm(prev => ({ ...prev, descricao: e.target.value }))}
              required
            />
            <input
              type="number"
              placeholder="Valor (R$)"
              step="0.01"
              min="0"
              value={form.valor}
              onChange={e => setForm(prev => ({ ...prev, valor: e.target.value }))}
              required
            />
          </div>
          <div className="form-row">
            <input
              type="date"
              value={form.data}
              onChange={e => setForm(prev => ({ ...prev, data: e.target.value }))}
            />
            <button type="submit" className="btn-primary">Salvar</button>
          </div>
        </form>
      )}

      {transacoes.length > 0 && (
        <>
          <section className="charts-section">
            <div className="chart-card">
              <h3>Gastos por Categoria</h3>
              {gastosPorCategoria.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={gastosPorCategoria}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                      label={({ name, valor }) => `${name}: R$ ${valor.toFixed(0)}`}
                    >
                      {gastosPorCategoria.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => `R$ ${Number(v).toFixed(2)}`} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="chart-empty">Adicione gastos para ver o gráfico</p>
              )}
            </div>
            <div className="chart-card">
              <h3>Últimos 7 Dias</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={ultimos7Dias}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a32" />
                  <XAxis dataKey="dia" stroke="#8a8a94" fontSize={12} />
                  <YAxis stroke="#8a8a94" fontSize={12} tickFormatter={v => `R$ ${v}`} />
                  <Tooltip
                    formatter={(v) => [`R$ ${Number(v).toFixed(2)}`, '']}
                    contentStyle={{ background: '#141418', border: '1px solid #2a2a32', borderRadius: 8 }}
                  />
                  <Legend />
                  <Bar dataKey="Entradas" fill="#22c55e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Saídas" fill="#DB2813" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </>
      )}

      <section className="lista-transacoes">
        <h3>Histórico de Transações</h3>
        {transacoes.length === 0 ? (
          <p className="empty-state">Nenhuma transação ainda. Adicione sua primeira!</p>
        ) : (
          <ul className="transacoes-list">
            {transacoes.map(t => (
              <li key={t.id} className={`transacao-item ${t.tipo}`}>
                <div className="transacao-info">
                  <span className="transacao-desc">{t.descricao}</span>
                  <span className="transacao-cat">{t.categoria}</span>
                  <span className="transacao-data">{format(new Date(t.data), 'dd/MM/yyyy', { locale: ptBR })}</span>
                </div>
                <div className="transacao-valor">
                  <span className={t.tipo === 'entrada' ? 'valor-entrada' : 'valor-saida'}>
                    {t.tipo === 'entrada' ? '+' : '-'} R$ {t.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                  <button className="btn-excluir" onClick={() => handleExcluir(t.id)} title="Excluir">×</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
