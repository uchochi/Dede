import { Outlet, NavLink } from 'react-router-dom'

export default function Layout() {
  return (
    <div className="app-layout">
      <nav className="sidebar">
        <div className="sidebar-brand">DEDE</div>
        <div className="sidebar-links">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <span>📱</span> Feed
          </NavLink>
          <NavLink to="/create" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <span>✏️</span> Create
          </NavLink>
          <NavLink to="/analytics" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <span>📊</span> Analytics
          </NavLink>
          <NavLink to="/account" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <span>⚙️</span> Account
          </NavLink>
        </div>
        <div className="sidebar-footer">
          <button className="logout-btn" onClick={() => { localStorage.clear(); window.location.href = '/login' }}>
            Logout
          </button>
        </div>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
