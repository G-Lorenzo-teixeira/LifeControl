import { NavLink } from 'react-router-dom'
import { getFraseDoDia } from '../utils/frasesDia'
import './Layout.css'

function FraseDoDia() {
  const { texto, autor } = getFraseDoDia()
  return (
    <p className="motivation" title={autor}>
      &quot;{texto}&quot; <span className="motivation-autor">— {autor}</span>
    </p>
  )
}

export default function Layout({ children }) {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <span className="logo">Organo</span>
          <span className="tagline">Foco no que importa</span>
        </div>
        <nav className="nav">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
            <span className="nav-icon">🏠</span>
            Dashboard
          </NavLink>
          <NavLink to="/financas" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">💰</span>
            Finanças
          </NavLink>
          <NavLink to="/organizacao" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">📋</span>
            Organização
          </NavLink>
        </nav>
        <div className="sidebar-footer">
          <FraseDoDia />
        </div>
      </aside>
      <main className="main-content">
        {children}
      </main>
    </div>
  )
}
