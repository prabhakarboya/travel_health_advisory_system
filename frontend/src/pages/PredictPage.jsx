import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin, Calendar, Thermometer, Wind, Droplets, User, Mountain, Clock, Activity, RefreshCw, ChevronRight } from 'lucide-react'
import Navbar from '../components/Navbar'
import { getCities, getCityData, predictRisk } from '../services/api'
import { useAuth } from '../context/AuthContext'

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const SEVERITIES = ['Low','Medium','High','Critical']

const Field = ({ label, icon: Icon, children }) => (
  <div>
    <label className="input-label" style={{ display:'flex', alignItems:'center', gap:6 }}>
      {Icon && <Icon size={11}/>} {label}
    </label>
    {children}
  </div>
)

export default function PredictPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [cities, setCities] = useState([])
  const [autoFilling, setAutoFilling] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    city: '', month: 'June',
    temperature: '', humidity: '', aqi: '', disease_cases: '',
    age: '', altitude: '', duration: '', disease_severity: 'Medium',
  })

  // Load available cities from backend (from your CSV)
  useEffect(() => {
    getCities()
      .then(r => setCities(r.data.weather_cities || r.data.all_cities || []))
      .catch(() => {})
  }, [])

  // Auto-fill environmental data when city is selected
  const handleCityChange = async (city) => {
    setForm(f => ({ ...f, city }))
    if (!city) return
    setAutoFilling(true)
    try {
      const r = await getCityData(city)
      const d = r.data
      setForm(f => ({
        ...f, city,
        temperature: d.temperature ?? f.temperature,
        humidity:    d.humidity    ?? f.humidity,
        aqi:         d.aqi         ?? f.aqi,
        altitude:    d.altitude    ?? f.altitude,
        disease_cases: d.disease_cases ?? f.disease_cases,
      }))
    } catch { /* city not in dataset — user fills manually */ }
    finally { setAutoFilling(false) }
  }

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = {
        city:             form.city,
        month:            form.month,
        temperature:      parseFloat(form.temperature),
        humidity:         parseFloat(form.humidity),
        aqi:              parseInt(form.aqi),
        disease_cases:    parseInt(form.disease_cases),
        age:              parseInt(form.age),
        altitude:         parseFloat(form.altitude),
        duration:         parseInt(form.duration),
        disease_severity: form.disease_severity,
      }
      const res = await predictRisk(payload)
      navigate('/result', { state: { result: res.data, input: payload } })
    } catch (err) {
      setError(err.response?.data?.detail || 'Prediction failed. Check all fields and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-wrapper">
      <Navbar/>
      <div style={{ maxWidth:860, margin:'0 auto', padding:'36px 24px' }}>

        <div className="fade-up" style={{ marginBottom:32 }}>
          <h1 style={{ fontSize:28, fontWeight:800, letterSpacing:'-0.03em', marginBottom:6 }}>
            Travel Risk Prediction
          </h1>
          <p style={{ color:'var(--text-secondary)', fontSize:14 }}>
            Select a destination — environmental data auto-fills from your dataset. Adjust if needed, then predict.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Step 1: Destination */}
          <div className="card fade-up fade-up-1" style={{ marginBottom:16 }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:20 }}>
              <div style={{ width:28, height:28, background:'var(--accent)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center' }}>
                <span style={{ fontSize:12, fontWeight:700, color:'#0a0a0a', fontFamily:'var(--font-mono)' }}>1</span>
              </div>
              <h2 style={{ fontSize:15, fontWeight:600 }}>Destination</h2>
              {autoFilling && <span style={{ fontSize:12, color:'var(--accent)', display:'flex', alignItems:'center', gap:6 }}><RefreshCw size={12} style={{ animation:'spin 0.7s linear infinite' }}/> Auto-filling…</span>}
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              <Field label="City / Destination" icon={MapPin}>
                {cities.length > 0 ? (
                  <select name="city" required value={form.city} onChange={e => handleCityChange(e.target.value)} className="input-field">
                    <option value="">Select city…</option>
                    {cities.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
                  </select>
                ) : (
                  <input type="text" name="city" required value={form.city} onChange={handleChange} placeholder="e.g. Hyderabad" className="input-field" onBlur={e => handleCityChange(e.target.value)}/>
                )}
              </Field>
              <Field label="Travel Month" icon={Calendar}>
                <select name="month" required value={form.month} onChange={handleChange} className="input-field">
                  {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </Field>
            </div>
          </div>

          {/* Step 2: Environmental */}
          <div className="card fade-up fade-up-2" style={{ marginBottom:16 }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:20 }}>
              <div style={{ width:28, height:28, background:'var(--info)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center' }}>
                <span style={{ fontSize:12, fontWeight:700, color:'#0a0a0a', fontFamily:'var(--font-mono)' }}>2</span>
              </div>
              <h2 style={{ fontSize:15, fontWeight:600 }}>Environmental Data</h2>
              <span style={{ fontSize:11, color:'var(--text-muted)', background:'var(--bg-elevated)', padding:'2px 8px', borderRadius:99 }}>auto-filled from dataset</span>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14 }}>
              <Field label="Temperature (°C)" icon={Thermometer}>
                <input type="number" name="temperature" required value={form.temperature} onChange={handleChange} placeholder="34" step="0.1" min="-20" max="55" className="input-field"/>
              </Field>
              <Field label="Humidity (%)" icon={Droplets}>
                <input type="number" name="humidity" required value={form.humidity} onChange={handleChange} placeholder="70" min="0" max="100" className="input-field"/>
              </Field>
              <Field label="AQI" icon={Wind}>
                <input type="number" name="aqi" required value={form.aqi} onChange={handleChange} placeholder="120" min="0" max="500" className="input-field"/>
              </Field>
              <Field label="Disease Cases" icon={Activity}>
                <input type="number" name="disease_cases" required value={form.disease_cases} onChange={handleChange} placeholder="15" min="0" className="input-field"/>
              </Field>
            </div>
          </div>

          {/* Step 3: Traveller profile */}
          <div className="card fade-up fade-up-3" style={{ marginBottom:16 }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:20 }}>
              <div style={{ width:28, height:28, background:'var(--risk-low)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center' }}>
                <span style={{ fontSize:12, fontWeight:700, color:'#0a0a0a', fontFamily:'var(--font-mono)' }}>3</span>
              </div>
              <h2 style={{ fontSize:15, fontWeight:600 }}>Your Profile</h2>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14 }}>
              <Field label="Your Age" icon={User}>
                <input type="number" name="age" required value={form.age} onChange={handleChange} placeholder="30" min="1" max="120" className="input-field"/>
              </Field>
              <Field label="Altitude (m)" icon={Mountain}>
                <input type="number" name="altitude" required value={form.altitude} onChange={handleChange} placeholder="500" min="0" className="input-field"/>
              </Field>
              <Field label="Duration (days)" icon={Clock}>
                <input type="number" name="duration" required value={form.duration} onChange={handleChange} placeholder="5" min="1" max="365" className="input-field"/>
              </Field>
              <Field label="Disease Severity">
                <select name="disease_severity" value={form.disease_severity} onChange={handleChange} className="input-field">
                  {SEVERITIES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
            </div>
          </div>

          {error && (
            <div style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)', borderRadius:'var(--radius-md)', padding:'10px 16px', color:'#f87171', fontSize:13, marginBottom:16 }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary fade-up fade-up-4" disabled={loading} style={{ width:'100%', justifyContent:'center', padding:'14px', fontSize:15 }}>
            {loading
              ? <><span className="spinner"/>&nbsp;Analysing risk…</>
              : <>Predict Health Risk <ChevronRight size={16}/></>
            }
          </button>
        </form>
      </div>
    </div>
  )
}
