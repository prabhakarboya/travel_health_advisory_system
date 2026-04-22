import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FlaskConical, History, BookOpen, MapPin, TrendingUp, AlertTriangle, CheckCircle, Zap } from 'lucide-react'
import Navbar from '../components/Navbar'
import { useAuth } from '../context/AuthContext'
import { getUserTrips } from '../services/api'

const RISK_COLORS = {
  Low:'var(--risk-low)', Moderate:'var(--risk-moderate)',
  High:'var(--risk-high)', Critical:'var(--risk-critical)',
}

const quickLinks = [
  { to:'/predict',  icon: FlaskConical, label:'New Prediction',   sub:'Check risk for a destination', color:'var(--accent)' },
  { to:'/history',  icon: History,      label:'Trip History',     sub:'View past predictions', color:'var(--info)' },
  { to:'/advisory', icon: BookOpen,     label:'Disease Advisory', sub:'Browse health advisories', color:'var(--risk-low)' },
]

export default function DashboardPage() {
  const { user } = useAuth()
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.user_id) {
      getUserTrips(user.user_id)
        .then(r => setTrips(r.data.trips || []))
        .catch(() => setTrips([]))
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [user])

  const recentTrips = trips.slice(0, 5)
  const riskCounts = trips.reduce((acc, t) => {
    acc[t.risk_level] = (acc[t.risk_level] || 0) + 1; return acc
  }, {})

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="page-wrapper">
      <Navbar/>
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'36px 24px' }}>

        {/* Header */}
        <div className="fade-up" style={{ marginBottom:36 }}>
          <p style={{ color:'var(--text-secondary)', fontSize:14, marginBottom:4 }}>{greeting},</p>
          <h1 style={{ fontSize:32, fontWeight:800, letterSpacing:'-0.03em' }}>
            {user?.name || 'Traveller'} <span style={{ color:'var(--accent)' }}>👋</span>
          </h1>
          <p style={{ color:'var(--text-secondary)', marginTop:6, fontSize:15 }}>
            {trips.length > 0
              ? `You have ${trips.length} saved trip prediction${trips.length > 1 ? 's' : ''}.`
              : 'Start by running your first travel health prediction.'}
          </p>
        </div>

        {/* Stats row */}
        {trips.length > 0 && (
          <div className="fade-up fade-up-1" style={{
            display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:32,
          }}>
            {[
              { label:'Total Trips',   value: trips.length,               icon: MapPin,       color:'var(--info)' },
              { label:'High Risk',     value: (riskCounts['High']||0) + (riskCounts['Critical']||0), icon: AlertTriangle, color:'var(--risk-high)' },
              { label:'Safe Trips',    value: riskCounts['Low']||0,        icon: CheckCircle,  color:'var(--risk-low)' },
              { label:'Avg Risk Score',value: trips.length > 0 ? (trips.reduce((s,t)=>s+(t.risk_score||0),0)/trips.length).toFixed(1) : 0, icon: TrendingUp, color:'var(--accent)' },
            ].map((s,i) => (
              <div key={i} className="card" style={{ display:'flex', alignItems:'center', gap:14 }}>
                <div style={{ width:40, height:40, borderRadius:10, background:`${s.color}22`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <s.icon size={18} color={s.color}/>
                </div>
                <div>
                  <div style={{ fontSize:22, fontWeight:800, fontFamily:'var(--font-display)', color:s.color, lineHeight:1 }}>{s.value}</div>
                  <div style={{ fontSize:12, color:'var(--text-secondary)', marginTop:3 }}>{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:24, alignItems:'start' }}>
          {/* Left column */}
          <div>
            {/* Quick actions */}
            <h2 className="fade-up fade-up-2" style={{ fontSize:16, fontWeight:600, marginBottom:14, color:'var(--text-secondary)', letterSpacing:'0.04em', textTransform:'uppercase', fontSize:12 }}>
              Quick Actions
            </h2>
            <div className="fade-up fade-up-2" style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:32 }}>
              {quickLinks.map(({ to, icon: Icon, label, sub, color }, i) => (
                <Link key={i} to={to} style={{
                  textDecoration:'none', background:'var(--bg-card)',
                  border:'1px solid var(--border-subtle)', borderRadius:'var(--radius-lg)',
                  padding:'20px', transition:'all 0.2s', display:'block',
                }}>
                  <div style={{ width:40, height:40, background:`${color}22`, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', marginBottom:14 }}>
                    <Icon size={20} color={color}/>
                  </div>
                  <div style={{ fontWeight:600, fontSize:14, color:'var(--text-primary)', marginBottom:4 }}>{label}</div>
                  <div style={{ fontSize:12, color:'var(--text-secondary)' }}>{sub}</div>
                </Link>
              ))}
            </div>

            {/* Recent trips */}
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
              <h2 style={{ fontSize:12, fontWeight:600, color:'var(--text-secondary)', letterSpacing:'0.04em', textTransform:'uppercase' }}>
                Recent Predictions
              </h2>
              {trips.length > 0 && <Link to="/history" style={{ fontSize:12, color:'var(--accent)' }}>View all →</Link>}
            </div>

            {loading ? (
              <div style={{ textAlign:'center', padding:40, color:'var(--text-muted)' }}><span className="spinner"/></div>
            ) : recentTrips.length === 0 ? (
              <div className="card" style={{ textAlign:'center', padding:'40px 24px', borderStyle:'dashed' }}>
                <FlaskConical size={32} color="var(--text-muted)" style={{ margin:'0 auto 12px' }}/>
                <p style={{ color:'var(--text-muted)', fontSize:14 }}>No predictions yet.</p>
                <Link to="/predict" className="btn btn-primary" style={{ marginTop:16, fontSize:13 }}>
                  Run First Prediction
                </Link>
              </div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {recentTrips.map((trip, i) => (
                  <div key={i} className="card fade-up" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'16px 20px', animationDelay:`${i*0.05}s` }}>
                    <div style={{ display:'flex', alignItems:'center', gap:14 }}>
                      <div style={{ width:38, height:38, background:'var(--bg-elevated)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center' }}>
                        <MapPin size={16} color="var(--text-secondary)"/>
                      </div>
                      <div>
                        <div style={{ fontWeight:600, fontSize:14 }}>{trip.city} <span style={{ color:'var(--text-muted)', fontWeight:400, fontSize:12 }}>· {trip.month}</span></div>
                        <div style={{ fontSize:12, color:'var(--text-secondary)' }}>
                          Score: <span style={{ fontFamily:'var(--font-mono)', color: RISK_COLORS[trip.risk_level] }}>{trip.risk_score}</span>
                          &nbsp;·&nbsp;AQI {trip.aqi} · {trip.temperature}°C
                        </div>
                      </div>
                    </div>
                    <span className={`risk-badge risk-${(trip.risk_level||'low').toLowerCase()}`}>
                      {trip.risk_level}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right column - tip card */}
          <div className="fade-up fade-up-3">
            <div style={{
              background:'linear-gradient(135deg, rgba(245,166,35,0.10) 0%, rgba(245,166,35,0.04) 100%)',
              border:'1px solid var(--accent-glow)', borderRadius:'var(--radius-lg)', padding:24,
            }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:16 }}>
                <Zap size={16} color="var(--accent)"/>
                <span style={{ fontSize:12, fontWeight:600, color:'var(--accent)', letterSpacing:'0.05em', textTransform:'uppercase' }}>
                  How It Works
                </span>
              </div>
              {[
                { n:1, t:'Select destination', d:'Choose your travel city and month from the dataset.' },
                { n:2, t:'Enter trip details',  d:'Provide your age, duration, and destination altitude.' },
                { n:3, t:'Get instant risk',    d:'Our Random Forest model + rule engine calculates your risk score.' },
                { n:4, t:'Read your advisory',  d:'Receive personalised precautions, medications, and safety tips.' },
              ].map(s => (
                <div key={s.n} style={{ display:'flex', gap:12, marginBottom:16 }}>
                  <div style={{ width:24, height:24, background:'var(--accent)', borderRadius:99, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, marginTop:1 }}>
                    <span style={{ fontSize:11, fontWeight:700, color:'#0a0a0a', fontFamily:'var(--font-mono)' }}>{s.n}</span>
                  </div>
                  <div>
                    <div style={{ fontSize:13, fontWeight:600, marginBottom:2 }}>{s.t}</div>
                    <div style={{ fontSize:12, color:'var(--text-secondary)', lineHeight:1.5 }}>{s.d}</div>
                  </div>
                </div>
              ))}
              <Link to="/predict" className="btn btn-primary" style={{ width:'100%', justifyContent:'center', marginTop:4, fontSize:13 }}>
                Start Prediction →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
