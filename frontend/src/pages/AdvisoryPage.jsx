import React, { useEffect, useState } from 'react'
import { Search, BookOpen, Pill, ShieldCheck, Lightbulb, ChevronDown, ChevronUp } from 'lucide-react'
import Navbar from '../components/Navbar'
import { getDiseaseList, getAdvisory } from '../services/api'

const RISK_LEVELS = ['Low', 'Moderate', 'High', 'Critical']
const RISK_COLORS = { Low:'var(--risk-low)', Moderate:'var(--risk-moderate)', High:'var(--risk-high)', Critical:'var(--risk-critical)' }

export default function AdvisoryPage() {
  const [diseases, setDiseases] = useState([])
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [riskLevel, setRiskLevel] = useState('High')
  const [advisory, setAdvisory] = useState(null)
  const [loadingAdvisory, setLoadingAdvisory] = useState(false)

  useEffect(() => {
    getDiseaseList()
      .then(r => setDiseases(r.data.diseases || []))
      .catch(() => {})
  }, [])

  const filtered = diseases.filter(d => d.toLowerCase().includes(search.toLowerCase()))

  const handleSelect = async (disease) => {
    setSelected(disease)
    setAdvisory(null)
    setLoadingAdvisory(true)
    try {
      const r = await getAdvisory({ disease_name: disease, risk_level: riskLevel })
      setAdvisory(r.data)
    } catch { setAdvisory(null) }
    finally { setLoadingAdvisory(false) }
  }

  const handleRiskChange = async (level) => {
    setRiskLevel(level)
    if (!selected) return
    setLoadingAdvisory(true)
    try {
      const r = await getAdvisory({ disease_name: selected, risk_level: level })
      setAdvisory(r.data)
    } catch { setAdvisory(null) }
    finally { setLoadingAdvisory(false) }
  }

  const splitSemicolon = (str) =>
    str ? str.split(';').map(s => s.trim()).filter(Boolean) : []

  return (
    <div className="page-wrapper">
      <Navbar/>
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'36px 24px' }}>

        <div className="fade-up" style={{ marginBottom:28 }}>
          <h1 style={{ fontSize:28, fontWeight:800, letterSpacing:'-0.03em', marginBottom:6 }}>Disease Advisory</h1>
          <p style={{ color:'var(--text-secondary)', fontSize:14 }}>
            Browse precautions, medications and safety tips from the disease dataset.
          </p>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'280px 1fr', gap:20, alignItems:'start' }}>

          {/* Disease list */}
          <div className="card fade-up fade-up-1" style={{ padding:0, overflow:'hidden' }}>
            <div style={{ padding:'14px 16px', borderBottom:'1px solid var(--border-subtle)' }}>
              <div style={{ position:'relative' }}>
                <Search size={14} style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }}/>
                <input
                  type="text" value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search disease…"
                  className="input-field" style={{ paddingLeft:34, fontSize:13, padding:'8px 12px 8px 34px' }}
                />
              </div>
            </div>
            <div style={{ maxHeight:520, overflowY:'auto' }}>
              {filtered.length === 0 ? (
                <div style={{ padding:'20px 16px', color:'var(--text-muted)', fontSize:13, textAlign:'center' }}>No diseases found</div>
              ) : (
                filtered.map((d, i) => (
                  <button key={i} onClick={() => handleSelect(d)} style={{
                    width:'100%', padding:'11px 16px', background: selected===d ? 'var(--accent-dim)' : 'none',
                    border:'none', borderBottom:'1px solid var(--border-subtle)', cursor:'pointer',
                    textAlign:'left', fontSize:13,
                    color: selected===d ? 'var(--accent)' : 'var(--text-primary)',
                    fontWeight: selected===d ? 600 : 400,
                    transition:'background 0.15s',
                  }}>
                    {d.charAt(0).toUpperCase()+d.slice(1)}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Advisory detail */}
          <div className="fade-up fade-up-2">
            {!selected ? (
              <div className="card" style={{ textAlign:'center', padding:'60px 24px', borderStyle:'dashed' }}>
                <BookOpen size={36} color="var(--text-muted)" style={{ margin:'0 auto 12px' }}/>
                <p style={{ color:'var(--text-muted)', fontSize:14 }}>Select a disease from the list to view its advisory information.</p>
              </div>
            ) : (
              <>
                {/* Header */}
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
                  <h2 style={{ fontSize:22, fontWeight:700, letterSpacing:'-0.02em' }}>
                    {selected.charAt(0).toUpperCase()+selected.slice(1)}
                  </h2>
                  {/* Risk level selector */}
                  <div style={{ display:'flex', gap:8 }}>
                    {RISK_LEVELS.map(lvl => (
                      <button key={lvl} onClick={() => handleRiskChange(lvl)} className="btn" style={{
                        padding:'5px 14px', fontSize:12,
                        background: riskLevel===lvl ? (RISK_COLORS[lvl]||'var(--accent)') : 'var(--bg-card)',
                        color: riskLevel===lvl ? '#0a0a0a' : 'var(--text-secondary)',
                        border:`1px solid ${riskLevel===lvl ? 'transparent' : 'var(--border-subtle)'}`,
                        fontWeight: riskLevel===lvl ? 600 : 400,
                      }}>
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                {loadingAdvisory ? (
                  <div style={{ textAlign:'center', padding:40 }}><span className="spinner"/></div>
                ) : advisory ? (
                  <div style={{ display:'grid', gap:14 }}>
                    {/* Precautions */}
                    <div className="card" style={{ borderLeft:`3px solid ${RISK_COLORS[riskLevel]||'var(--accent)'}` }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}>
                        <ShieldCheck size={16} color={RISK_COLORS[riskLevel]||'var(--accent)'}/>
                        <h3 style={{ fontSize:14, fontWeight:600 }}>Precautions</h3>
                        <span className={`risk-badge risk-${riskLevel.toLowerCase()}`}>{riskLevel} Risk</span>
                      </div>
                      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                        {splitSemicolon(advisory.advisory?.precautions || advisory.precautions).map((p, j) => (
                          <div key={j} style={{ display:'flex', gap:10, fontSize:13, color:'var(--text-primary)' }}>
                            <span style={{ color:RISK_COLORS[riskLevel], marginTop:3, flexShrink:0 }}>›</span>
                            {p}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Medications */}
                    <div className="card">
                      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}>
                        <Pill size={16} color="var(--info)"/>
                        <h3 style={{ fontSize:14, fontWeight:600 }}>Medications</h3>
                      </div>
                      <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                        {splitSemicolon(advisory.advisory?.medications || advisory.medications).map((m, j) => (
                          <span key={j} style={{
                            background:'var(--info-bg)', color:'var(--info)',
                            border:'1px solid rgba(79,163,224,0.2)',
                            borderRadius:99, padding:'4px 12px', fontSize:12, fontWeight:500,
                          }}>
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Safety tips */}
                    <div className="card">
                      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}>
                        <Lightbulb size={16} color="var(--accent)"/>
                        <h3 style={{ fontSize:14, fontWeight:600 }}>Safety Tips</h3>
                      </div>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                        {splitSemicolon(advisory.advisory?.safety_tips || advisory.safety_tips).map((t, j) => (
                          <div key={j} style={{
                            background:'var(--bg-elevated)', borderRadius:'var(--radius-md)',
                            padding:'10px 14px', fontSize:13, color:'var(--text-primary)',
                            display:'flex', gap:8, alignItems:'flex-start',
                          }}>
                            <span style={{ color:'var(--accent)', flexShrink:0, marginTop:2 }}>✦</span>
                            {t}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="card" style={{ textAlign:'center', padding:'40px 24px', color:'var(--text-muted)', fontSize:14 }}>
                    No advisory data found for {selected} at {riskLevel} risk level.
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
