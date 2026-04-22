import React from 'react'
import { Link } from 'react-router-dom'
import { Shield, Zap, MapPin, Activity, ChevronRight, Wind, Thermometer, Droplets } from 'lucide-react'

const features = [
  { icon: Activity,    title: 'ML Risk Prediction',     desc: 'Random Forest model trained on real Indian weather, pollution, and disease outbreak data.' },
  { icon: Wind,        title: 'Live Environmental Data', desc: 'AQI, PM2.5, temperature, and humidity from real city datasets updated continuously.' },
  { icon: MapPin,      title: '2500+ Locations',         desc: 'Covers major Indian tourist destinations from Leh to Andaman, hill stations to coastal cities.' },
  { icon: Zap,         title: 'Instant Advisory',        desc: 'Rule-based engine generates personalised health tips, medication guidance, and safety precautions.' },
  { icon: Thermometer, title: 'Climate Risk Analysis',   desc: 'Accounts for seasonal patterns, monsoon risk, heatwaves, and altitude sickness zones.' },
  { icon: Droplets,    title: 'Disease Surveillance',    desc: 'Tracks active case counts and outbreak patterns across states and tourist corridors.' },
]

const stats = [
  { value: '2,500+', label: 'Tourist Destinations' },
  { value: '40+',    label: 'Indian Cities' },
  { value: '50+',    label: 'Disease Profiles' },
  { value: '95%',    label: 'Model Accuracy' },
]

export default function LandingPage() {
  return (
    <div className="page-wrapper hero-gradient" style={{ minHeight:'100vh' }}>
      {/* Nav */}
      <nav style={{
        padding:'20px 40px', display:'flex', alignItems:'center',
        justifyContent:'space-between', maxWidth:1200, margin:'0 auto',
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{
            width:36, height:36, background:'var(--accent)',
            borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center',
          }}>
            <Shield size={20} color="#0a0a0a" strokeWidth={2.5}/>
          </div>
          <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:19, letterSpacing:'-0.03em' }}>
            TravelShield
          </span>
        </div>
        <div style={{ display:'flex', gap:12 }}>
          <Link to="/login"    className="btn btn-ghost" style={{ fontSize:13 }}>Sign In</Link>
          <Link to="/register" className="btn btn-primary" style={{ fontSize:13 }}>Start Free</Link>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'80px 40px 60px', textAlign:'center' }}>
        {/* Badge */}
        <div className="fade-up" style={{
          display:'inline-flex', alignItems:'center', gap:8,
          background:'var(--accent-dim)', border:'1px solid var(--accent-glow)',
          borderRadius:99, padding:'6px 16px', marginBottom:32,
        }}>
          <span className="live-dot"/>
          <span style={{ fontSize:12, color:'var(--accent)', fontWeight:600, fontFamily:'var(--font-mono)', letterSpacing:'0.04em' }}>
            AI-POWERED · REAL-TIME · INDIA
          </span>
        </div>

        <h1 className="fade-up fade-up-1" style={{
          fontSize: 'clamp(42px, 7vw, 78px)',
          fontWeight:800, letterSpacing:'-0.04em',
          lineHeight:1.05, marginBottom:28,
        }}>
          Know Your Health Risk
          <br/>
          <span style={{ color:'var(--accent)' }}>Before You Travel</span>
        </h1>

        <p className="fade-up fade-up-2" style={{
          fontSize:18, color:'var(--text-secondary)', maxWidth:560,
          margin:'0 auto 48px', lineHeight:1.7, fontWeight:300,
        }}>
          AI-powered disease risk prediction for every destination in India.
          Input your travel details — get personalised health advisories in seconds.
        </p>

        <div className="fade-up fade-up-3" style={{ display:'flex', gap:14, justifyContent:'center', flexWrap:'wrap' }}>
          <Link to="/register" className="btn btn-primary" style={{ fontSize:15, padding:'14px 32px' }}>
            Check Your Risk <ChevronRight size={16}/>
          </Link>
          <Link to="/login" className="btn btn-ghost" style={{ fontSize:15, padding:'14px 32px' }}>
            Sign In
          </Link>
        </div>
      </div>

      {/* Stats bar */}
      <div className="fade-up fade-up-4" style={{
        maxWidth:1200, margin:'0 auto', padding:'0 40px 80px',
      }}>
        <div style={{
          display:'grid', gridTemplateColumns:'repeat(4,1fr)',
          background:'var(--bg-card)', border:'1px solid var(--border-subtle)',
          borderRadius:'var(--radius-xl)', overflow:'hidden',
        }}>
          {stats.map((s, i) => (
            <div key={i} style={{
              padding:'28px 24px', textAlign:'center',
              borderRight: i < stats.length - 1 ? '1px solid var(--border-subtle)' : 'none',
            }}>
              <div className="stat-value">{s.value}</div>
              <div style={{ fontSize:13, color:'var(--text-secondary)', marginTop:6, fontWeight:400 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 40px 100px' }}>
        <h2 style={{ textAlign:'center', fontSize:36, marginBottom:12 }}>
          Everything you need for <span style={{ color:'var(--accent)' }}>safe travel</span>
        </h2>
        <p style={{ textAlign:'center', color:'var(--text-secondary)', marginBottom:56, fontSize:16 }}>
          Built on real datasets, trained ML models, and authoritative disease records.
        </p>
        <div style={{
          display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:20,
        }}>
          {features.map((f, i) => (
            <div key={i} className="card fade-up" style={{ animationDelay:`${i*0.06}s` }}>
              <div style={{
                width:40, height:40, background:'var(--accent-dim)',
                borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center',
                marginBottom:16,
              }}>
                <f.icon size={20} color="var(--accent)"/>
              </div>
              <h3 style={{ fontSize:16, marginBottom:8, fontWeight:600 }}>{f.title}</h3>
              <p style={{ fontSize:13, color:'var(--text-secondary)', lineHeight:1.65 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{
        maxWidth:1200, margin:'0 auto', padding:'0 40px 100px',
      }}>
        <div style={{
          background:'linear-gradient(135deg, rgba(245,166,35,0.12) 0%, rgba(79,163,224,0.06) 100%)',
          border:'1px solid var(--accent-glow)', borderRadius:'var(--radius-xl)',
          padding:'60px 40px', textAlign:'center',
        }}>
          <h2 style={{ fontSize:36, marginBottom:16 }}>Ready to travel smarter?</h2>
          <p style={{ color:'var(--text-secondary)', marginBottom:32, fontSize:16 }}>
            Join thousands of travellers who check their health risk before every trip.
          </p>
          <Link to="/register" className="btn btn-primary" style={{ fontSize:15, padding:'14px 36px' }}>
            Get Started Free <ChevronRight size={16}/>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div style={{
        borderTop:'1px solid var(--border-subtle)', textAlign:'center',
        padding:'24px', color:'var(--text-muted)', fontSize:13,
      }}>
        © 2025 TravelShield · AI-Based Disease Risk Prediction System · India
      </div>
    </div>
  )
}
