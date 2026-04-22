import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Shield, User, Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react'
import { registerUser } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({ name:'', email:'', password:'', confirm:'' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }
    setLoading(true)
    try {
      const res = await registerUser({ name: form.name, email: form.email, password: form.password })
      setSuccess(true)
      setTimeout(() => {
        login({ user_id: res.data.user_id, email: form.email, name: form.name })
        navigate('/dashboard')
      }, 1200)
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="hero-gradient" style={{
      minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:24,
    }}>
      <div style={{ width:'100%', maxWidth:440 }}>
        <div style={{ textAlign:'center', marginBottom:36 }}>
          <Link to="/" style={{ display:'inline-flex', alignItems:'center', gap:10, textDecoration:'none' }}>
            <div style={{ width:44, height:44, background:'var(--accent)', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center' }}>
              <Shield size={24} color="#0a0a0a" strokeWidth={2.5}/>
            </div>
            <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:22, color:'var(--text-primary)' }}>TravelShield</span>
          </Link>
          <h1 style={{ marginTop:28, fontSize:26, fontWeight:700, marginBottom:8 }}>Create your account</h1>
          <p style={{ color:'var(--text-secondary)', fontSize:14 }}>Start checking travel health risk for free</p>
        </div>

        <form onSubmit={handleSubmit} className="card fade-up" style={{ padding:32 }}>
          {error && (
            <div style={{ display:'flex', alignItems:'center', gap:8, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)', borderRadius:'var(--radius-md)', padding:'10px 14px', marginBottom:20, color:'#f87171', fontSize:13 }}>
              <AlertCircle size={15}/> {error}
            </div>
          )}
          {success && (
            <div style={{ display:'flex', alignItems:'center', gap:8, background:'rgba(34,211,160,0.1)', border:'1px solid rgba(34,211,160,0.2)', borderRadius:'var(--radius-md)', padding:'10px 14px', marginBottom:20, color:'var(--risk-low)', fontSize:13 }}>
              <CheckCircle size={15}/> Account created! Redirecting…
            </div>
          )}

          <div style={{ display:'grid', gap:16, marginBottom:8 }}>
            <div>
              <label className="input-label">Full Name</label>
              <div style={{ position:'relative' }}>
                <User size={15} style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }}/>
                <input type="text" name="name" required value={form.name} onChange={handleChange} placeholder="Ravi Kumar" className="input-field" style={{ paddingLeft:38 }}/>
              </div>
            </div>
            <div>
              <label className="input-label">Email Address</label>
              <div style={{ position:'relative' }}>
                <Mail size={15} style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }}/>
                <input type="email" name="email" required value={form.email} onChange={handleChange} placeholder="you@example.com" className="input-field" style={{ paddingLeft:38 }}/>
              </div>
            </div>
            <div>
              <label className="input-label">Password</label>
              <div style={{ position:'relative' }}>
                <Lock size={15} style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }}/>
                <input type={showPw ? 'text' : 'password'} name="password" required value={form.password} onChange={handleChange} placeholder="Min 6 characters" className="input-field" style={{ paddingLeft:38, paddingRight:42 }}/>
                <button type="button" onClick={() => setShowPw(v=>!v)} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)' }}>
                  {showPw ? <EyeOff size={15}/> : <Eye size={15}/>}
                </button>
              </div>
            </div>
            <div>
              <label className="input-label">Confirm Password</label>
              <div style={{ position:'relative' }}>
                <Lock size={15} style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }}/>
                <input type="password" name="confirm" required value={form.confirm} onChange={handleChange} placeholder="Repeat password" className="input-field" style={{ paddingLeft:38 }}/>
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading||success} style={{ width:'100%', justifyContent:'center', padding:'12px', marginTop:16 }}>
            {loading ? <><span className="spinner"/>&nbsp;Creating account…</> : 'Create Account'}
          </button>

          <p style={{ textAlign:'center', marginTop:20, fontSize:13, color:'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color:'var(--accent)', fontWeight:500 }}>Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
