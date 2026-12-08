import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { clearAuth, getUser } from '../api'
import { useState } from 'react'

export default function Layout() {
  const nav = useNavigate()
  const user = getUser()
  const [showLogout, setShowLogout] = useState(false)
  const name = user?.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : 'User'
  const initials = ((user?.first_name?.[0] || '') + (user?.last_name?.[0] || '')).toUpperCase() || 'U'
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand small">TASKMATE</div>
        <nav className="nav">
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/schedule">Schedule</NavLink>
          <NavLink to="/assignments">Assignments</NavLink>
          <NavLink to="/projects">Projects</NavLink>
        </nav>
        <button className="logout" onClick={() => setShowLogout(true)}>Log Out</button>
      </aside>
      <main className="main"><Outlet context={{ user }} /></main>
      {showLogout && <div className="modal-bg" onClick={() => setShowLogout(false)}><div className="modal" onClick={e=>e.stopPropagation()}>
        <h3>Log Out from TASKMATE?</h3>
        <p className="muted">Kamu perlu masuk kembali menggunakan akun kampusmu untuk melihat jadwal dan tugas.</p>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={()=>setShowLogout(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={()=>{clearAuth(); nav('/login')}}>Yes, Log Out</button>
        </div>
      </div></div>}
    </div>
  )
}
