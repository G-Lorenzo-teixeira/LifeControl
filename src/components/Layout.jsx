import { NavLink } from 'react-router-dom'
import './Layout.css'

export default function Layout({ children }) {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <span className="logo">ControleLifeQa</span>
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
          <p className="motivation">"Cada dia um passo mais perto da CD Projekt Red"</p>
        </div>
      </aside>
      <main className="main-content">
        {children}
      </main>
    </div>
  )
}
