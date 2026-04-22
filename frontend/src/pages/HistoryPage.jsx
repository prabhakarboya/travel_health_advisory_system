import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Thermometer, Wind, Activity, ChevronDown, ChevronUp, FlaskConical } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts'
import Navbar from '../components/Navbar'
import { useAuth } from '../context/AuthContext'
import { getUserTrips } from '../services/api'

const RISK_COLORS = {
  Low:'#22d3a0', Moderate:'#f5c842', High:'#f5813a', Critical:'#ef4444',
}

export default function HistoryPage() {
  const { user } = useAuth()
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(null)
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    getUserTrips(user?.user_id)
      .then(r => setTrips(r.data.trips || []))
      .catch(() => setTrips([]))
      .finally(() => setLoading(false))
  }, [user])

  const FILTERS = ['All', 'Low', 'Moderate', 'High', 'Critical']
  const filtered = filter === 'All' ? trips : trips.filter(t => t.risk_level === filter)

  // Chart data
  const riskDist = Object.entries(
    trips.reduce((acc,t) => { acc[t.risk_level]=(acc[t.risk_level]||0)+1; return acc }, {})
  ).map(([name,value]) => ({ name, value, fill: RISK_COLORS[name]||'#8a9bb0' }))

  const recentScores = [...trips].slice(0,10).reverse().map((t,i) => ({
    name: `#${i+1}`, city: t.city, score: t.risk_score, fill: RISK_COLORS[t.risk_level]||'#8a9bb0'
  }))

  return (
    <div className="page-wrapper">
      <Navbar/>
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'36px 24px' }}>

        <div className="fade-up" style={{ marginBottom:28 }}>
          <h1 style={{ fontSize:28, fontWeight:800, letterSpacing:'-0.03em', marginBottom:6 }}>Trip History</h1>
          <p style={{ color:'var(--text-secondary)', fontSize:14 }}>All your saved health risk predictions.</p>
        </div>

        {loading ? (
          <div style={{ textAlign:'center', padding:80 }}><span className="spinner"/></div>
        ) : trips.length === 0 ? (
          <div className="card" style={{ textAlign:'center', padding:'60px 24px' }}>
            <FlaskConical size={40} color="var(--text-muted)" style={{ margin:'0 auto 16px' }}/>
            <p style={{ color:'var(--text-muted)', marginBottom:16 }}>No predictions saved yet.</p>
            <Link to="/predict" className="btn btn-primary">Run Your First Prediction</Link>
          </div>
        ) : (
          <>
            {/* Charts */}
            <div className="fade-up fade-up-1" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:28 }}>
              <div className="card">
                <h3 style={{ fontSize:13, color:'var(--text-secondary)', letterSpacing:'0.04em', textTransform:'uppercase', marginBottom:16 }}>
                  Risk Score Trend (last 10)
                </h3>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={recentScores} barSize={22}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
                    <XAxis dataKey="name" tick={{ fill:'#8a9bb0', fontSize:11 }} axisLine={false} tickLine={false}/>
                    <YAxis domain={[0,100]} tick={{ fill:'#8a9bb0', fontSize:11 }} axisLine={false} tickLine={false}/>
                    <Tooltip
                      contentStyle={{ background:'var(--bg-card)', border:'1px solid var(--border-default)', borderRadius:10, fontSize:12 }}
                      labelFormatter={(_, p) => p[0]?.payload?.city || ''}
                      formatter={v => [v.toFixed(1), 'Risk Score']}
                    />
                    <Bar dataKey="score" radius={[4,4,0,0]}>
                      {recentScores.map((e,i) => <Cell key={i} fill={e.fill}/>)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="card">
                <h3 style={{ fontSize:13, color:'var(--text-secondary)', letterSpacing:'0.04em', textTransform:'uppercase', marginBottom:16 }}>
                  Risk Distribution
                </h3>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={riskDist} cx="50%" cy="50%" innerRadius={48} outerRadius={72} paddingAngle={3} dataKey="value">
                      {riskDist.map((e,i) => <Cell key={i} fill={e.fill}/>)}
                    </Pie>
                    <Tooltip contentStyle={{ background:'var(--bg-card)', border:'1px solid var(--border-default)', borderRadius:10, fontSize:12 }}/>
                    <Legend formatter={v => <span style={{ color:'var(--text-secondary)', fontSize:12 }}>{v}</span>}/>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Filter tabs */}
            <div className="fade-up fade-up-2" style={{ display:'flex', gap:8, marginBottom:16, flexWrap:'wrap' }}>
              {FILTERS.map(f => (
                <button key={f} onClick={() => setFilter(f)} className="btn" style={{
                  padding:'6px 16px', fontSize:13,
                  background: filter === f ? (RISK_COLORS[f]||'var(--accent)') : 'var(--bg-card)',
                  color: filter === f ? '#0a0a0a' : 'var(--text-secondary)',
                  border: `1px solid ${filter === f ? 'transparent' : 'var(--border-subtle)'}`,
                }}>
                  {f} {f !== 'All' && `(${trips.filter(t=>t.risk_level===f).length})`}
                </button>
              ))}
            </div>

            {/* Trips list */}
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {filtered.map((trip, i) => {
                const isOpen = expanded === i
                const color = RISK_COLORS[trip.risk_level] || '#8a9bb0'
                return (
                  <div key={i} className="card fade-up" style={{
                    padding:0, overflow:'hidden', animationDelay:`${i*0.04}s`,
                    borderLeft:`3px solid ${color}`,
                  }}>
                    <button onClick={() => setExpanded(isOpen ? null : i)} style={{
                      width:'100%', background:'none', border:'none', cursor:'pointer',
                      display:'flex', alignItems:'center', justifyContent:'space-between',
                      padding:'16px 20px', textAlign:'left',
                    }}>
                      <div style={{ display:'flex', alignItems:'center', gap:14 }}>
                        <div style={{ width:36, height:36, background:`${color}22`, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                          <MapPin size={15} color={color}/>
                        </div>
                        <div>
                          <div style={{ fontWeight:600, fontSize:14, color:'var(--text-primary)' }}>
                            {trip.city?.charAt(0).toUpperCase()+trip.city?.slice(1)}
                            <span style={{ color:'var(--text-muted)', fontWeight:400, fontSize:12, marginLeft:8 }}>· {trip.month}</span>
                          </div>
                          <div style={{ fontSize:12, color:'var(--text-secondary)', marginTop:2, display:'flex', gap:12 }}>
                            <span style={{ display:'flex', alignItems:'center', gap:4 }}><Thermometer size={11}/>{trip.temperature}°C</span>
                            <span style={{ display:'flex', alignItems:'center', gap:4 }}><Wind size={11}/>AQI {trip.aqi}</span>
                            <span style={{ display:'flex', alignItems:'center', gap:4 }}><Activity size={11}/>{trip.disease_cases} cases</span>
                          </div>
                        </div>
                      </div>
                      <div style={{ display:'flex', alignItems:'center', gap:14 }}>
                        <div style={{ textAlign:'right' }}>
                          <div style={{ fontFamily:'var(--font-mono)', fontSize:20, fontWeight:700, color, lineHeight:1 }}>{trip.risk_score}</div>
                          <div style={{ fontSize:10, color:'var(--text-muted)', marginTop:2 }}>SCORE</div>
                        </div>
                        <span className={`risk-badge risk-${(trip.risk_level||'low').toLowerCase()}`}>{trip.risk_level}</span>
                        {isOpen ? <ChevronUp size={16} color="var(--text-muted)"/> : <ChevronDown size={16} color="var(--text-muted)"/>}
                      </div>
                    </button>

                    {isOpen && (
                      <div style={{ padding:'0 20px 20px', borderTop:'1px solid var(--border-subtle)' }}>
                        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginTop:14 }}>
                          {[
                            ['Humidity',   `${trip.humidity}%`],
                            ['Age',        `${trip.age} yrs`],
                            ['Altitude',   `${trip.altitude}m`],
                            ['Duration',   `${trip.duration} days`],
                            ['Severity',   trip.disease_severity],
                            ['ML Predict', trip.ml_prediction],
                          ].map(([k,v]) => (
                            <div key={k} style={{ background:'var(--bg-elevated)', borderRadius:'var(--radius-sm)', padding:'8px 12px' }}>
                              <div style={{ fontSize:10, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.04em', marginBottom:3 }}>{k}</div>
                              <div style={{ fontSize:13, fontFamily:'var(--font-mono)', fontWeight:500 }}>{v}</div>
                            </div>
                          ))}
                        </div>
                        {trip.advisory_tips?.length > 0 && (
                          <div style={{ marginTop:14 }}>
                            <div style={{ fontSize:11, color:'var(--text-muted)', marginBottom:8, textTransform:'uppercase', letterSpacing:'0.04em' }}>Advisory Tips</div>
                            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                              {trip.advisory_tips.map((t,j) => (
                                <div key={j} style={{ display:'flex', gap:8, fontSize:12, color:'var(--text-secondary)' }}>
                                  <span style={{ color, marginTop:3 }}>›</span> {t}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
