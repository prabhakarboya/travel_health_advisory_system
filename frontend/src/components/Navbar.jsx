import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Shield, LayoutDashboard, FlaskConical, History, BookOpen, LogOut, Menu, X } from 'lucide-react'

const navLinks = [
  { to: '/dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { to: '/predict',   label: 'Predict',    icon: FlaskConical },
  { to: '/history',   label: 'History',    icon: History },
  { to: '/advisory',  label: 'Advisory',   icon: BookOpen },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(8,12,15,0.85)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-subtle)',
      padding: '0 24px',
    }}>
      <div style={{
        maxWidth: 1200, margin: '0 auto',
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', height: 60,
      }}>
        {/* Logo */}
        <Link to={user ? '/dashboard' : '/'} style={{ display:'flex', alignItems:'center', gap:10, textDecoration:'none' }}>
          <div style={{
            width:32, height:32, background:'var(--accent)',
            borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center'
          }}>
            <Shield size={18} color="#0a0a0a" strokeWidth={2.5}/>
          </div>
          <span style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:17, color:'var(--text-primary)', letterSpacing:'-0.02em' }}>
            TravelShield
          </span>
        </Link>

        {/* Desktop nav */}
        {user && (
          <div style={{ display:'flex', alignItems:'center', gap:4 }}>
            {navLinks.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to
              return (
                <Link key={to} to={to} style={{
                  display:'flex', alignItems:'center', gap:6,
                  padding:'7px 14px', borderRadius:'var(--radius-md)',
                  fontSize:13, fontWeight:500, textDecoration:'none',
                  color: active ? 'var(--accent)' : 'var(--text-secondary)',
                  background: active ? 'var(--accent-dim)' : 'transparent',
                  transition:'all 0.15s',
                }}>
                  <Icon size={15}/>
                  {label}
                </Link>
              )
            })}
          </div>
        )}

        {/* Right */}
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          {user ? (
            <>
              <span style={{ fontSize:13, color:'var(--text-muted)', fontFamily:'var(--font-mono)' }}>
                {user.name?.split(' ')[0] || 'User'}
              </span>
              <button onClick={handleLogout} className="btn btn-ghost" style={{ padding:'7px 14px', fontSize:13 }}>
                <LogOut size={14}/>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost" style={{ padding:'7px 16px', fontSize:13 }}>Login</Link>
              <Link to="/register" className="btn btn-primary" style={{ padding:'7px 16px', fontSize:13 }}>Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
