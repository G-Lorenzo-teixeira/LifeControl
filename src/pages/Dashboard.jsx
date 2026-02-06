import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { getFinancas, getOrganizacao } from '../utils/storage'
import './Dashboard.css'

export default function Dashboard() {
  const { transacoes, saldoInicial } = getFinancas()
  const { metas } = getOrganizacao()

  const saldoAtual = transacoes.reduce((acc, t) => {
    return t.tipo === 'entrada' ? acc + t.valor : acc - t.valor
  }, saldoInicial)

  const metasHoje = metas.filter(m => {
    const metaData = new Date(m.data)
    const hoje = new Date()
    return metaData.toDateString() === hoje.toDateString() && !m.concluida
  })

  const metasConcluidas = metas.filter(m => m.concluida)

  return (
    <div className="dashboard">
      <header className="page-header">
        <h1>Olá! 👋</h1>
        <p className="subtitle">Hoje é {format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })}</p>
      </header>

      <section className="cards-grid">
        <Link to="/financas" className="card card-financas">
          <div className="card-icon">💰</div>
          <div className="card-content">
            <h3>Saldo Atual</h3>
            <p className="card-value">
              R$ {saldoAtual.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
            <span className="card-hint">Ver finanças →</span>
          </div>
        </Link>

        <Link to="/organizacao" className="card card-organizacao">
          <div className="card-icon">🎯</div>
          <div className="card-content">
            <h3>Metas de Hoje</h3>
            <p className="card-value">{metasHoje.length}</p>
            <span className="card-hint">Organizar dia →</span>
          </div>
        </Link>

        <div className="card card-motivacao">
          <div className="card-icon">⚡</div>
          <div className="card-content">
            <h3>Total Concluído</h3>
            <p className="card-value">{metasConcluidas.length} metas</p>
            <span className="card-hint">Continue assim!</span>
          </div>
        </div>
      </section>

      <section className="motivation-block">
        <blockquote>
          "A preguiça é o maior inimigo do sucesso. Cada pequeno passo conta."
        </blockquote>
        <p>Você está no caminho para se tornar referência e alcançar a CD Projekt Red. Foco! 🔥</p>
      </section>
    </div>
  )
}
