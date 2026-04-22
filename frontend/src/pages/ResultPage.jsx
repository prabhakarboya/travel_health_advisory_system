import React from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { RefreshCw, MapPin, Thermometer, Wind, Droplets, Activity, User, Mountain, Clock, ShieldCheck, Pill, Lightbulb, AlertTriangle, CheckCircle } from 'lucide-react'
import Navbar from '../components/Navbar'
import RiskGauge from '../components/RiskGauge'

const RISK_ICONS = {
  Low: CheckCircle, Moderate: Activity, High: AlertTriangle, Critical: AlertTriangle,
}
const RISK_COLORS = {
  Low:'var(--risk-low)', Moderate:'var(--risk-moderate)', High:'var(--risk-high)', Critical:'var(--risk-critical)',
}

function ConfidenceBar({ label, value, color }) {
  return (
    <div style={{ marginBottom:10 }}>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
        <span style={{ fontSize:12, color:'var(--text-secondary)' }}>{label}</span>
        <span style={{ fontSize:12, fontFamily:'var(--font-mono)', color }}>{value?.toFixed(1)}%</span>
      </div>
      <div style={{ height:6, background:'var(--bg-elevated)', borderRadius:3, overflow:'hidden' }}>
        <div style={{
          height:'100%', width:`${value||0}%`, background:color,
          borderRadius:3, transition:'width 1s cubic-bezier(0.4,0,0.2,1)',
          boxShadow:`0 0 8px ${color}66`,
        }}/>
      </div>
    </div>
  )
}

function InfoChip({ icon: Icon, label, value }) {
  return (
    <div style={{
      display:'flex', alignItems:'center', gap:10,
      background:'var(--bg-elevated)', borderRadius:'var(--radius-md)', padding:'10px 14px',
    }}>
      <Icon size={14} color="var(--text-muted)"/>
      <div>
        <div style={{ fontSize:10, color:'var(--text-muted)', letterSpacing:'0.04em', textTransform:'uppercase', marginBottom:1 }}>{label}</div>
        <div style={{ fontSize:13, fontWeight:600, fontFamily:'var(--font-mono)' }}>{value}</div>
      </div>
    </div>
  )
}

export default function ResultPage() {
  const { state } = useLocation()
  const navigate = useNavigate()

  if (!state?.result) {
    return (
      <div className="page-wrapper">
        <Navbar/>
        <div style={{ textAlign:'center', padding:'80px 24px' }}>
          <p style={{ color:'var(--text-secondary)' }}>No result data found.</p>
          <Link to="/predict" className="btn btn-primary" style={{ marginTop:16 }}>Run Prediction</Link>
        </div>
      </div>
    )
  }

  const { result, input } = state
  const { ml_prediction, risk_score, risk_level, confidence } = result
  const RiskIcon = RISK_ICONS[risk_level] || Activity
  const riskColor = RISK_COLORS[risk_level] || 'var(--accent)'
  const advisory = result.advisory_tips || []

  const confColors = {
    Low: 'var(--risk-low)', Medium: 'var(--risk-moderate)',
    Moderate: 'var(--risk-moderate)', High: 'var(--risk-high)', Critical: 'var(--risk-critical)',
  }

  return (
    <div className="page-wrapper">
      <Navbar/>
      <div style={{ maxWidth:1100, margin:'0 auto', padding:'36px 24px' }}>

        {/* Header */}
        <div className="fade-up" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:28 }}>
          <div>
            <h1 style={{ fontSize:26, fontWeight:800, letterSpacing:'-0.03em', marginBottom:4 }}>Risk Assessment Result</h1>
            <p style={{ color:'var(--text-secondary)', fontSize:13, display:'flex', alignItems:'center', gap:6 }}>
              <MapPin size={13}/> {input.city?.charAt(0).toUpperCase()+input.city?.slice(1)} · {input.month}
            </p>
          </div>
          <div style={{ display:'flex', gap:10 }}>
            <button onClick={() => navigate('/predict')} className="btn btn-ghost" style={{ fontSize:13 }}>
              <RefreshCw size={14}/> New Prediction
            </button>
            <Link to="/history" className="btn btn-ghost" style={{ fontSize:13 }}>View History</Link>
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'300px 1fr', gap:20, marginBottom:20 }}>
          {/* Gauge card */}
          <div className="card fade-up fade-up-1" style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:20, padding:28 }}>
            <RiskGauge score={risk_score} riskLevel={risk_level} size={200}/>
            <div style={{ textAlign:'center', width:'100%' }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8, marginBottom:12 }}>
                <RiskIcon size={16} color={riskColor}/>
                <span style={{ fontSize:14, fontWeight:600, color:riskColor }}>{risk_level} Risk Level</span>
              </div>
              <div style={{ fontSize:12, color:'var(--text-muted)', marginBottom:16 }}>
                ML Model: <span style={{ color:riskColor, fontFamily:'var(--font-mono)', fontWeight:600 }}>{ml_prediction}</span>
              </div>

              {/* Confidence bars */}
              {confidence && Object.keys(confidence).length > 0 && (
                <div style={{ width:'100%' }}>
                  <p style={{ fontSize:11, color:'var(--text-muted)', marginBottom:10, textTransform:'uppercase', letterSpacing:'0.04em' }}>Model Confidence</p>
                  {Object.entries(confidence).sort((a,b)=>b[1]-a[1]).map(([lvl, pct]) => (
                    <ConfidenceBar key={lvl} label={lvl} value={pct} color={confColors[lvl]||'var(--text-secondary)'}/>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Input summary + advisory */}
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {/* Input summary */}
            <div className="card fade-up fade-up-2">
              <h3 style={{ fontSize:13, fontWeight:600, color:'var(--text-secondary)', letterSpacing:'0.04em', textTransform:'uppercase', marginBottom:14 }}>
                Input Summary
              </h3>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10 }}>
                <InfoChip icon={Thermometer} label="Temperature" value={`${input.temperature}°C`}/>
                <InfoChip icon={Droplets}    label="Humidity"    value={`${input.humidity}%`}/>
                <InfoChip icon={Wind}        label="AQI"         value={input.aqi}/>
                <InfoChip icon={Activity}    label="Cases"       value={input.disease_cases}/>
                <InfoChip icon={User}        label="Age"         value={`${input.age} yrs`}/>
                <InfoChip icon={Mountain}    label="Altitude"    value={`${input.altitude}m`}/>
                <InfoChip icon={Clock}       label="Duration"    value={`${input.duration} days`}/>
                <InfoChip icon={ShieldCheck} label="Severity"    value={input.disease_severity}/>
              </div>
            </div>

            {/* Advisory tips */}
            {advisory.length > 0 && (
              <div className="card fade-up fade-up-3" style={{
                border:`1px solid ${riskColor}33`,
                background:`linear-gradient(135deg, ${riskColor}08 0%, transparent 100%)`,
              }}>
                <h3 style={{ fontSize:13, fontWeight:600, color:'var(--text-secondary)', letterSpacing:'0.04em', textTransform:'uppercase', marginBottom:14, display:'flex', alignItems:'center', gap:8 }}>
                  <Lightbulb size={14} color="var(--accent)"/> Health Advisory Tips
                </h3>
                <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                  {advisory.map((tip, i) => (
                    <div key={i} className="fade-up" style={{
                      display:'flex', gap:10, animationDelay:`${0.15 + i*0.04}s`,
                      background:'var(--bg-elevated)', borderRadius:'var(--radius-md)', padding:'10px 14px',
                    }}>
                      <div style={{ width:6, height:6, borderRadius:99, background:riskColor, flexShrink:0, marginTop:5 }}/>
                      <span style={{ fontSize:13, color:'var(--text-primary)', lineHeight:1.5 }}>{tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom action row */}
        <div className="fade-up fade-up-4" style={{ display:'flex', gap:12, justifyContent:'center', marginTop:8 }}>
          <Link to="/predict" className="btn btn-primary">
            <RefreshCw size={14}/> New Prediction
          </Link>
          <Link to="/advisory" className="btn btn-ghost">
            <Pill size={14}/> Browse Disease Advisory
          </Link>
          <Link to="/history" className="btn btn-ghost">
            View All Trip History
          </Link>
        </div>
      </div>
    </div>
  )
}
