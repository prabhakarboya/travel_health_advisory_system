import React, { useEffect, useState } from 'react'

const RISK_CONFIG = {
  Low:      { color: '#22d3a0', label: 'Low Risk',      score_range: [0,25] },
  Moderate: { color: '#f5c842', label: 'Moderate Risk', score_range: [26,50] },
  High:     { color: '#f5813a', label: 'High Risk',     score_range: [51,75] },
  Critical: { color: '#ef4444', label: 'Critical Risk', score_range: [76,100] },
}

export default function RiskGauge({ score = 0, riskLevel = 'Low', size = 200 }) {
  const [animated, setAnimated] = useState(0)
  const config = RISK_CONFIG[riskLevel] || RISK_CONFIG['Low']

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(score), 100)
    return () => clearTimeout(timer)
  }, [score])

  const r = (size / 2) - 16
  const cx = size / 2
  const cy = size / 2
  const circumference = 2 * Math.PI * r
  // Use 270 degrees of the circle (from 135° to 405°)
  const arcLength = circumference * 0.75
  const filledLength = (animated / 100) * arcLength
  const dashArray = `${filledLength} ${circumference}`
  const rotation = 135

  return (
    <div style={{ position:'relative', width:size, height:size, margin:'0 auto' }}>
      <svg width={size} height={size} style={{ transform: `rotate(${rotation}deg)` }}>
        {/* Track */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={10}
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeLinecap="round"
        />
        {/* Filled arc */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={config.color}
          strokeWidth={10}
          strokeDasharray={dashArray}
          strokeLinecap="round"
          style={{
            transition: 'stroke-dasharray 1.2s cubic-bezier(0.4,0,0.2,1)',
            filter: `drop-shadow(0 0 8px ${config.color}66)`
          }}
        />
      </svg>
      {/* Center text */}
      <div style={{
        position:'absolute', inset:0,
        display:'flex', flexDirection:'column',
        alignItems:'center', justifyContent:'center',
        gap:4,
      }}>
        <div style={{
          fontFamily:'var(--font-display)',
          fontSize: size * 0.18,
          fontWeight:800,
          color: config.color,
          lineHeight:1,
        }}>
          {Math.round(animated)}
        </div>
        <div style={{ fontSize: size * 0.065, color:'var(--text-muted)', fontFamily:'var(--font-mono)', letterSpacing:'0.05em' }}>
          RISK SCORE
        </div>
        <div style={{
          fontSize: size * 0.075, fontWeight:600,
          color: config.color, marginTop:2,
          fontFamily:'var(--font-display)',
        }}>
          {config.label}
        </div>
      </div>
    </div>
  )
}
