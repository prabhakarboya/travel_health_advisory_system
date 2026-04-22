import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Shield, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { loginUser } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({ email:'', password:'' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await loginUser(form)
      login({ user_id: res.data.user_id, email: form.email, name: form.email.split('@')[0] })
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="hero-gradient" style={{
      minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:24,
    }}>
      <div style={{ width:'100%', maxWidth:420 }}>
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:40 }}>
          <Link to="/" style={{ display:'inline-flex', alignItems:'center', gap:10, textDecoration:'none' }}>
            <div style={{ width:44, height:44, background:'var(--accent)', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center' }}>
              <Shield size={24} color="#0a0a0a" strokeWidth={2.5}/>
            </div>
            <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:22, color:'var(--text-primary)' }}>TravelShield</span>
          </Link>
          <h1 style={{ marginTop:28, fontSize:26, fontWeight:700, marginBottom:8 }}>Welcome back</h1>
          <p style={{ color:'var(--text-secondary)', fontSize:14 }}>Sign in to check your travel health risk</p>
        </div>

        <form onSubmit={handleSubmit} className="card fade-up" style={{ padding:32 }}>
          {error && (
            <div style={{
              display:'flex', alignItems:'center', gap:8,
              background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)',
              borderRadius:'var(--radius-md)', padding:'10px 14px', marginBottom:20,
              color:'#f87171', fontSize:13,
            }}>
              <AlertCircle size={15}/> {error}
            </div>
          )}

          <div style={{ marginBottom:18 }}>
            <label className="input-label">Email Address</label>
            <div style={{ position:'relative' }}>
              <Mail size={15} style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }}/>
              <input
                type="email" name="email" required
                value={form.email} onChange={handleChange}
                placeholder="you@example.com"
                className="input-field" style={{ paddingLeft:38 }}
              />
            </div>
          </div>

          <div style={{ marginBottom:26 }}>
            <label className="input-label">Password</label>
            <div style={{ position:'relative' }}>
              <Lock size={15} style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }}/>
              <input
                type={showPw ? 'text' : 'password'} name="password" required
                value={form.password} onChange={handleChange}
                placeholder="••••••••"
                className="input-field" style={{ paddingLeft:38, paddingRight:42 }}
              />
              <button type="button" onClick={() => setShowPw(v=>!v)} style={{
                position:'absolute', right:12, top:'50%', transform:'translateY(-50%)',
                background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)',
              }}>
                {showPw ? <EyeOff size={15}/> : <Eye size={15}/>}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width:'100%', justifyContent:'center', padding:'12px' }}>
            {loading ? <><span className="spinner"/>&nbsp;Signing in…</> : 'Sign In'}
          </button>

          <p style={{ textAlign:'center', marginTop:20, fontSize:13, color:'var(--text-secondary)' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color:'var(--accent)', fontWeight:500 }}>Create one</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
