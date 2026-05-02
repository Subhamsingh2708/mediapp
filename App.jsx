import { useCallback, useEffect, useMemo, useState } from 'react'

const DOCTORS = [
  { id: 1, name: 'Dr. Priya Sharma', spec: 'Cardiology', exp: 12, rating: 4.9, av: 'PS', avail: true, fee: 800, slots: ['09:00', '10:00', '11:00', '14:00', '15:00'], bg: '#0d9488' },
  { id: 2, name: 'Dr. Rahul Mehta', spec: 'Orthopedics', exp: 8, rating: 4.7, av: 'RM', avail: true, fee: 600, slots: ['09:30', '10:30', '14:30', '15:30'], bg: '#0891b2' },
  { id: 3, name: 'Dr. Ananya Singh', spec: 'Dermatology', exp: 6, rating: 4.8, av: 'AS', avail: true, fee: 500, slots: ['10:00', '11:00', '12:00', '15:00'], bg: '#7c3aed' },
  { id: 4, name: 'Dr. Vikram Nair', spec: 'Neurology', exp: 15, rating: 4.9, av: 'VN', avail: false, fee: 1000, slots: [], bg: '#dc2626' },
  { id: 5, name: 'Dr. Sunita Patel', spec: 'Pediatrics', exp: 10, rating: 4.6, av: 'SP', avail: true, fee: 450, slots: ['09:00', '10:00', '11:00', '14:00'], bg: '#d97706' },
  { id: 6, name: 'Dr. Arjun Kumar', spec: 'General Medicine', exp: 9, rating: 4.5, av: 'AK', avail: true, fee: 400, slots: ['08:30', '09:30', '10:30', '14:30', '15:30', '16:30'], bg: '#059669' },
]

const SPECS = ['All', 'Cardiology', 'Orthopedics', 'Dermatology', 'Neurology', 'Pediatrics', 'General Medicine']

const INITIAL_APTS = [
  { id: 'APT001', docId: 1, doctor: 'Dr. Priya Sharma', spec: 'Cardiology', date: '2026-05-08', time: '10:00', status: 'upcoming', reason: 'Chest pain checkup', fee: 800 },
  { id: 'APT002', docId: 3, doctor: 'Dr. Ananya Singh', spec: 'Dermatology', date: '2026-04-28', time: '11:00', status: 'completed', reason: 'Skin rash treatment', fee: 500 },
  { id: 'APT003', docId: 6, doctor: 'Dr. Arjun Kumar', spec: 'General Medicine', date: '2026-04-20', time: '09:30', status: 'completed', reason: 'Annual checkup', fee: 400 },
  { id: 'APT004', docId: 2, doctor: 'Dr. Rahul Mehta', spec: 'Orthopedics', date: '2026-04-15', time: '14:30', status: 'cancelled', reason: 'Knee pain', fee: 600 },
  { id: 'APT005', docId: 5, doctor: 'Dr. Sunita Patel', spec: 'Pediatrics', date: '2026-05-12', time: '10:00', status: 'upcoming', reason: 'Child vaccination', fee: 450 },
  { id: 'APT006', docId: 1, doctor: 'Dr. Priya Sharma', spec: 'Cardiology', date: '2026-04-08', time: '15:00', status: 'completed', reason: 'Follow-up ECG', fee: 800 },
  { id: 'APT007', docId: 6, doctor: 'Dr. Arjun Kumar', spec: 'General Medicine', date: '2026-05-16', time: '08:30', status: 'upcoming', reason: 'Fever and cough', fee: 400 },
]

const CHART = [
  { d: 'Mon', v: 8 },
  { d: 'Tue', v: 12 },
  { d: 'Wed', v: 6 },
  { d: 'Thu', v: 15 },
  { d: 'Fri', v: 10 },
  { d: 'Sat', v: 4 },
  { d: 'Sun', v: 2 },
]

const PIE = [
  { n: 'Cardiology', v: 28, c: '#0d9488' },
  { n: 'Orthopedics', v: 15, c: '#0891b2' },
  { n: 'Dermatology', v: 22, c: '#7c3aed' },
  { n: 'Neurology', v: 10, c: '#dc2626' },
  { n: 'Pediatrics', v: 18, c: '#d97706' },
  { n: 'General', v: 30, c: '#059669' },
]

const PER_PAGE = 4

const ROLE_OPTIONS = [
  { id: 'patient', label: 'Patient', desc: 'Book & manage visits', icon: '👤', c: '#0d9488', cb: 'rgba(13,148,136,.08)' },
  { id: 'doctor', label: 'Doctor', desc: 'View schedule', icon: '🩺', c: '#0891b2', cb: 'rgba(8,145,178,.08)' },
  { id: 'admin', label: 'Admin', desc: 'Manage system', icon: '⚙️', c: '#7c3aed', cb: 'rgba(124,58,237,.08)' },
]

function userInitials(name) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function Avatar({ init, size, bg, emoji }) {
  if (emoji) {
    return (
      <div className="av" style={{ width: size, height: size, fontSize: size * 0.45, background: bg }}>
        {emoji}
      </div>
    )
  }
  return (
    <div className="av" style={{ width: size, height: size, fontSize: size * 0.36, background: bg }}>
      {init}
    </div>
  )
}

function StatusBadge({ status }) {
  const label = status.charAt(0).toUpperCase() + status.slice(1)
  return <span className={`badge ${status}`}>{label}</span>
}

function Stars({ rating }) {
  let out = ''
  for (let i = 1; i <= 5; i++) out += i <= Math.floor(rating) ? '★' : '☆'
  return (
    <span className="stars">
      {out}
      <span style={{ color: 'var(--muted)', fontSize: 11, marginLeft: 4 }}>{rating}</span>
    </span>
  )
}

function piePaths() {
  const pieTot = PIE.reduce((a, p) => a + p.v, 0)
  let angle = 0
  const r = 60
  const cx = 90
  const cy = 75
  return PIE.map((p, i) => {
    const sl = (p.v / pieTot) * 2 * Math.PI
    const x1 = cx + r * Math.sin(angle)
    const y1 = cy - r * Math.cos(angle)
    const x2 = cx + r * Math.sin(angle + sl)
    const y2 = cy - r * Math.cos(angle + sl)
    const lg = sl > Math.PI ? 1 : 0
    const d = `M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r},0,${lg},1,${x2.toFixed(1)},${y2.toFixed(1)} Z`
    angle += sl
    return <path key={i} d={d} fill={p.c} opacity={0.9} />
  })
}

export default function App() {
  const [user, setUser] = useState(null)
  const [page, setPage] = useState('dashboard')
  const [dark, setDark] = useState(true)
  const [apts, setApts] = useState(() => [...INITIAL_APTS])

  const [bookStep, setBookStep] = useState(1)
  const [bookDoc, setBookDoc] = useState(null)
  const [bookSpec, setBookSpec] = useState('All')
  const [bookDate, setBookDate] = useState('')
  const [bookTime, setBookTime] = useState('')
  const [bookReason, setBookReason] = useState('')
  const [bookDone, setBookDone] = useState(false)
  const [bookErr, setBookErr] = useState({ doc: '', date: '', time: '', reason: '' })

  const [selectedRole, setSelectedRole] = useState(null)
  const [loginName, setLoginName] = useState('')
  const [loginErr, setLoginErr] = useState('')

  const [apSearch, setApSearch] = useState('')
  const [apDebSearch, setApDebSearch] = useState('')
  const [apStatus, setApStatus] = useState('all')
  const [apSpec, setApSpec] = useState('All')
  const [apSort, setApSort] = useState('date-desc')
  const [apPage, setApPage] = useState(1)

  const [docSearch, setDocSearch] = useState('')
  const [docSpec, setDocSpec] = useState('All')
  const [docAvail, setDocAvail] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => {
      setApDebSearch(apSearch)
      setApPage(1)
    }, 400)
    return () => clearTimeout(t)
  }, [apSearch])

  const resetBookFlow = useCallback(() => {
    setBookStep(1)
    setBookDoc(null)
    setBookSpec('All')
    setBookDate('')
    setBookTime('')
    setBookReason('')
    setBookDone(false)
    setBookErr({ doc: '', date: '', time: '', reason: '' })
  }, [])

  const goPage = useCallback(
    (p) => {
      setPage(p)
      if (p === 'book') resetBookFlow()
    },
    [resetBookFlow],
  )

  const doLogin = useCallback(() => {
    const name = loginName.trim()
    if (!selectedRole) {
      setLoginErr('Please select a role')
      return
    }
    if (!name) {
      setLoginErr('Please enter your name')
      return
    }
    setUser({ role: selectedRole, name })
    setPage('dashboard')
    setSelectedRole(null)
    setLoginName('')
    setLoginErr('')
  }, [loginName, selectedRole])

  const logout = useCallback(() => {
    setUser(null)
    setPage('dashboard')
    setSelectedRole(null)
  }, [])

  const navLinks = useMemo(() => {
    const links = {
      patient: [
        { id: 'dashboard', label: 'Dashboard', ic: '📊' },
        { id: 'book', label: 'Book Appointment', ic: '📅' },
        { id: 'appointments', label: 'My Appointments', ic: '📋' },
        { id: 'doctors', label: 'Find Doctors', ic: '🩺' },
      ],
      doctor: [
        { id: 'dashboard', label: 'Dashboard', ic: '📊' },
        { id: 'appointments', label: 'Appointments', ic: '📋' },
        { id: 'doctors', label: 'Doctor Profiles', ic: '👤' },
      ],
      admin: [
        { id: 'dashboard', label: 'Dashboard', ic: '📊' },
        { id: 'appointments', label: 'All Appointments', ic: '📋' },
        { id: 'doctors', label: 'Doctors', ic: '🩺' },
        { id: 'book', label: 'Add Appointment', ic: '➕' },
      ],
    }
    return links[user?.role] || links.patient
  }, [user?.role])

  const maxV = useMemo(() => Math.max(...CHART.map((d) => d.v)), [])

  const filteredApts = useMemo(() => {
    let res = apts
    if (apDebSearch) {
      const q = apDebSearch.toLowerCase()
      res = res.filter(
        (a) =>
          a.doctor.toLowerCase().includes(q) ||
          a.spec.toLowerCase().includes(q) ||
          a.reason.toLowerCase().includes(q),
      )
    }
    if (apStatus !== 'all') res = res.filter((a) => a.status === apStatus)
    if (apSpec !== 'All') res = res.filter((a) => a.spec === apSpec)
    return [...res].sort((a, b) => {
      if (apSort === 'date-desc') return b.date.localeCompare(a.date)
      if (apSort === 'date-asc') return a.date.localeCompare(b.date)
      if (apSort === 'doctor') return a.doctor.localeCompare(b.doctor)
      if (apSort === 'status') return a.status.localeCompare(b.status)
      return 0
    })
  }, [apts, apDebSearch, apStatus, apSpec, apSort])

  const apPages = Math.max(1, Math.ceil(filteredApts.length / PER_PAGE))
  const apPageSafe = apPage > apPages ? 1 : apPage
  const pagedApts = filteredApts.slice((apPageSafe - 1) * PER_PAGE, apPageSafe * PER_PAGE)

  useEffect(() => {
    if (apPage > apPages) setApPage(1)
  }, [apPage, apPages])

  const filteredDocs = useMemo(() => {
    return DOCTORS.filter((d) => {
      const ms = d.name.toLowerCase().includes(docSearch.toLowerCase())
      const msp = docSpec === 'All' || d.spec === docSpec
      const ma = !docAvail || d.avail
      return ms && msp && ma
    })
  }, [docSearch, docSpec, docAvail])

  const bookNext = useCallback(() => {
    if (bookStep === 1) {
      if (!bookDoc) {
        setBookErr((e) => ({ ...e, doc: 'Please select a doctor' }))
        return
      }
      setBookErr((e) => ({ ...e, doc: '' }))
      setBookStep(2)
      return
    }
    if (bookStep === 2) {
      let ok = true
      const err = { doc: '', date: '', time: '', reason: '' }
      if (!bookDate) {
        err.date = 'Please select a date'
        ok = false
      }
      if (!bookTime) {
        err.time = 'Please select a time slot'
        ok = false
      }
      setBookErr((e) => ({ ...e, ...err }))
      if (ok) setBookStep(3)
    }
  }, [bookStep, bookDoc, bookDate, bookTime])

  const confirmBook = useCallback(() => {
    if (!bookReason.trim()) {
      setBookErr((e) => ({ ...e, reason: 'Please enter a reason for your visit' }))
      return
    }
    setBookErr((e) => ({ ...e, reason: '' }))
    const newId = `APT${String(apts.length + 1).padStart(3, '0')}`
    setApts((prev) => [
      {
        id: newId,
        docId: bookDoc.id,
        doctor: bookDoc.name,
        spec: bookDoc.spec,
        date: bookDate,
        time: bookTime,
        status: 'upcoming',
        reason: bookReason,
        fee: bookDoc.fee,
      },
      ...prev,
    ])
    setBookDone(true)
  }, [bookReason, bookDoc, bookDate, bookTime, apts.length])

  const cancelApt = useCallback((id) => {
    setApts((prev) => prev.map((a) => (a.id === id ? { ...a, status: 'cancelled' } : a)))
  }, [])

  if (!user) {
    return (
      <div className={dark ? 'dark' : ''} style={{ minHeight: '100vh' }}>
        <div className="login-outer">
          <div className="login-card">
            <div style={{ textAlign: 'center', marginBottom: 30 }}>
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 14,
                  background: '#0d9488',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 10px',
                  fontSize: 26,
                }}
              >
                🏥
              </div>
              <h1 style={{ fontSize: 24, fontWeight: 700, color: '#0f172a' }}>MediBook</h1>
              <p style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>Healthcare Appointment Management System</p>
            </div>
            <p style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 10 }}>Select your role</p>
            <div style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
              {ROLE_OPTIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={`role-card${selectedRole === r.id ? ' sel' : ''}`}
                  style={{
                    ['--selc']: r.c,
                    ['--selb']: r.cb,
                    borderColor: selectedRole === r.id ? r.c : '#e2e8f0',
                    background: selectedRole === r.id ? r.cb : '#fff',
                  }}
                  onClick={() => {
                    setSelectedRole(r.id)
                    setLoginErr('')
                  }}
                >
                  <div style={{ fontSize: 24, marginBottom: 6 }}>{r.icon}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: selectedRole === r.id ? r.c : '#374151' }}>{r.label}</div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{r.desc}</div>
                </button>
              ))}
            </div>
            <div style={{ marginBottom: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Your name</label>
              <input
                className="inp"
                placeholder="Enter your full name"
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && doLogin()}
                style={{ width: '100%', padding: '10px 14px', fontSize: 14 }}
              />
            </div>
            <div style={{ color: '#ef4444', fontSize: 12, minHeight: 18, marginBottom: 6 }}>{loginErr}</div>
            <button
              type="button"
              onClick={doLogin}
              style={{
                width: '100%',
                padding: 12,
                background: '#0d9488',
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
                marginTop: 4,
              }}
            >
              Sign In →
            </button>
            <p style={{ textAlign: 'center', fontSize: 11, color: '#94a3b8', marginTop: 14 }}>Demo app — try all 3 roles!</p>
          </div>
        </div>
      </div>
    )
  }

  const dashboard = (
    <>
      <div className="ph">
        <h1>Welcome back, {user.name} 👋</h1>
        <p>{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>
      <div style={{ padding: '0 28px 28px' }}>
        <div className="stat-grid">
          {[
            ['Total', '📋', apts.length, '#0d9488'],
            ['Upcoming', '⏰', apts.filter((a) => a.status === 'upcoming').length, '#0891b2'],
            ['Completed', '✅', apts.filter((a) => a.status === 'completed').length, '#22c55e'],
            ['Cancelled', '❌', apts.filter((a) => a.status === 'cancelled').length, '#ef4444'],
          ].map(([l, ic, v, c]) => (
            <div key={l} className="stat">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ fontSize: 22 }}>{ic}</span>
                <span style={{ fontSize: 26, fontWeight: 700, color: c }}>{v}</span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--muted)' }}>{l} Appointments</p>
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 16, marginBottom: 20 }}>
          <div className="card">
            <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--tx)', marginBottom: 14 }}>Weekly Appointments</h3>
            <div className="chart-bar">
              {CHART.map((d) => (
                <div key={d.d} className="bar-col">
                  <div className="bar-fill" style={{ height: `${Math.round((d.v / maxV) * 100)}%`, position: 'relative' }} title={d.v}>
                    <div style={{ position: 'absolute', top: -18, width: '100%', textAlign: 'center', fontSize: 11, color: 'var(--muted)' }}>{d.v}</div>
                  </div>
                  <div className="bar-lbl">{d.d}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--tx)', marginBottom: 10 }}>By Specialty</h3>
            <svg viewBox="0 0 180 150" style={{ width: '100%' }}>
              <circle cx="90" cy="75" r="40" fill="var(--card)" />
              {piePaths()}
            </svg>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
              {PIE.map((p) => (
                <span key={p.n} style={{ fontSize: 10, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.c, display: 'inline-block' }} />
                  {p.n}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--tx)' }}>Recent Appointments</h3>
            <button type="button" onClick={() => goPage('appointments')} style={{ fontSize: 12, color: 'var(--pri)', background: 'none', border: 'none', cursor: 'pointer' }}>
              View all →
            </button>
          </div>
          <table>
            <thead>
              <tr>
                {['Doctor', 'Specialty', 'Date', 'Time', 'Fee', 'Status'].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {apts.slice(0, 5).map((a) => (
                <tr key={a.id}>
                  <td style={{ fontWeight: 500 }}>{a.doctor}</td>
                  <td style={{ color: 'var(--muted)' }}>{a.spec}</td>
                  <td style={{ color: 'var(--muted)' }}>{a.date}</td>
                  <td style={{ color: 'var(--muted)' }}>{a.time}</td>
                  <td style={{ color: 'var(--pri)', fontWeight: 600 }}>₹{a.fee}</td>
                  <td>
                    <StatusBadge status={a.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )

  const filtBookDocs = bookSpec === 'All' ? DOCTORS.filter((d) => d.avail) : DOCTORS.filter((d) => d.spec === bookSpec && d.avail)
  const today = new Date().toISOString().split('T')[0]

  const bookWizard = bookDone ? (
    <div style={{ padding: '80px 32px', textAlign: 'center' }}>
      <div style={{ fontSize: 56, marginBottom: 14 }}>✅</div>
      <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--tx)' }}>Appointment Confirmed!</h2>
      <p style={{ color: 'var(--muted)', marginTop: 8 }}>
        Your appointment with <strong>{bookDoc?.name}</strong>
      </p>
      <p style={{ color: 'var(--muted)', marginBottom: 24 }}>
        on {bookDate} at {bookTime} is booked.
      </p>
      <button type="button" className="btn btn-pri" onClick={resetBookFlow}>
        Book Another
      </button>
      <button type="button" className="btn btn-ghost" style={{ marginLeft: 10 }} onClick={() => goPage('appointments')}>
        View Appointments
      </button>
    </div>
  ) : (
    <>
      <div className="ph">
        <h1>Book Appointment</h1>
        <p>Schedule your visit in 3 simple steps</p>
      </div>
      <div style={{ padding: '0 28px 28px', maxWidth: 720 }}>
        <div className="steps">
          {['Select Doctor', 'Pick Date & Time', 'Confirm & Book'].map((s, i) => {
            const stepNum = i + 1
            const done = bookStep > stepNum
            const active = bookStep === stepNum
            return (
              <div key={s} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                  <div
                    className="step-circle"
                    style={{
                      background: done || active ? '#0d9488' : dark ? '#334155' : '#e2e8f0',
                      color: done || active ? '#fff' : dark ? '#64748b' : '#94a3b8',
                    }}
                  >
                    {done ? '✓' : stepNum}
                  </div>
                  <div className="step-lbl" style={{ color: active ? 'var(--pri)' : 'var(--muted)', fontWeight: active ? 600 : 400 }}>
                    {s}
                  </div>
                </div>
                {i < 2 && (
                  <div className="step-line" style={{ background: bookStep > stepNum ? '#0d9488' : 'var(--border)', marginBottom: 18 }} />
                )}
              </div>
            )
          })}
        </div>
        {bookStep === 1 && (
          <div>
            <div className="filter-row">
              {SPECS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  className={`sp-pill${bookSpec === sp ? ' sel' : ''}`}
                  onClick={() => {
                    setBookSpec(sp)
                    setBookDoc(null)
                    setBookErr((e) => ({ ...e, doc: '' }))
                  }}
                >
                  {sp}
                </button>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {filtBookDocs.map((d) => (
                <div
                  key={d.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setBookDoc(d)
                    setBookErr((e) => ({ ...e, doc: '' }))
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && setBookDoc(d)}
                  style={{
                    background: 'var(--card)',
                    border: `2px solid ${bookDoc?.id === d.id ? 'var(--pri)' : 'var(--border)'}`,
                    borderRadius: 12,
                    padding: 15,
                    cursor: 'pointer',
                    transition: '0.15s',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 10 }}>
                    <Avatar init={d.av} size={44} bg={d.bg} />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--tx)' }}>{d.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>{d.spec}</div>
                    </div>
                  </div>
                  <Stars rating={d.rating} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12, color: 'var(--muted)' }}>
                    <span>{d.exp} yrs exp</span>
                    <span style={{ color: 'var(--pri)', fontWeight: 600 }}>₹{d.fee}</span>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ color: '#ef4444', fontSize: 12, marginTop: 8, minHeight: 16 }}>{bookErr.doc}</div>
          </div>
        )}
        {bookStep === 2 && bookDoc && (
          <div>
            <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 11, padding: 14, display: 'flex', alignItems: 'center', gap: 11, marginBottom: 20 }}>
              <Avatar init={bookDoc.av} size={40} bg={bookDoc.bg} />
              <div>
                <div style={{ fontWeight: 600, color: 'var(--tx)' }}>{bookDoc.name}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                  {bookDoc.spec} · ₹{bookDoc.fee}
                </div>
              </div>
            </div>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--tx)', display: 'block', marginBottom: 7 }}>Select Date</label>
            <input
              type="date"
              className="inp"
              value={bookDate}
              min={today}
              onChange={(e) => {
                setBookDate(e.target.value)
                setBookErr((er) => ({ ...er, date: '' }))
              }}
              style={{ marginBottom: 4 }}
            />
            <div style={{ color: '#ef4444', fontSize: 12, minHeight: 16, marginBottom: 12 }}>{bookErr.date}</div>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--tx)', display: 'block', marginBottom: 8 }}>Available Slots</label>
            <div>
              {bookDoc.slots.map((sl) => (
                <button
                  key={sl}
                  type="button"
                  className={`slot${bookTime === sl ? ' sel' : ''}`}
                  onClick={() => {
                    setBookTime(sl)
                    setBookErr((er) => ({ ...er, time: '' }))
                  }}
                >
                  {sl}
                </button>
              ))}
            </div>
            <div style={{ color: '#ef4444', fontSize: 12, minHeight: 16, marginTop: 6 }}>{bookErr.time}</div>
          </div>
        )}
        {bookStep === 3 && bookDoc && (
          <div>
            <div className="card" style={{ marginBottom: 18 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--tx)', marginBottom: 12 }}>Appointment Summary</h3>
              {[
                ['Doctor', bookDoc.name],
                ['Specialty', bookDoc.spec],
                ['Date', bookDate],
                ['Time', bookTime],
                ['Fee', `₹${bookDoc.fee}`],
              ].map(([l, v]) => (
                <div
                  key={l}
                  style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}
                >
                  <span style={{ color: 'var(--muted)' }}>{l}</span>
                  <span style={{ color: 'var(--tx)', fontWeight: 500 }}>{v}</span>
                </div>
              ))}
            </div>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--tx)', display: 'block', marginBottom: 7 }}>Reason for Visit *</label>
            <textarea
              className="inp"
              rows={3}
              placeholder="Briefly describe your symptoms..."
              value={bookReason}
              onChange={(e) => {
                setBookReason(e.target.value)
                setBookErr((er) => ({ ...er, reason: '' }))
              }}
              style={{ width: '100%', resize: 'vertical' }}
            />
            <div style={{ color: '#ef4444', fontSize: 12, minHeight: 16, marginTop: 4 }}>{bookErr.reason}</div>
          </div>
        )}
        <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
          {bookStep > 1 && (
            <button type="button" className="btn btn-ghost" onClick={() => setBookStep((s) => Math.max(1, s - 1))}>
              ← Back
            </button>
          )}
          {bookStep < 3 ? (
            <button type="button" className="btn btn-pri" onClick={bookNext}>
              Next →
            </button>
          ) : (
            <button type="button" className="btn btn-pri" style={{ background: '#22c55e' }} onClick={confirmBook}>
              ✅ Confirm Booking
            </button>
          )}
        </div>
      </div>
    </>
  )

  const appointmentsPage = (
    <>
      <div className="ph">
        <h1>My Appointments</h1>
        <p>
          {filteredApts.length} appointment{filteredApts.length !== 1 ? 's' : ''} found
        </p>
      </div>
      <div style={{ padding: '0 28px 28px' }}>
        <div className="filter-row">
          <input
            className="inp"
            value={apSearch}
            onChange={(e) => setApSearch(e.target.value)}
            placeholder="🔍  Search doctor, specialty, reason..."
            style={{ width: 260 }}
          />
          <select className="inp" value={apStatus} onChange={(e) => { setApStatus(e.target.value); setApPage(1) }}>
            {['all', 'upcoming', 'completed', 'cancelled'].map((v) => (
              <option key={v} value={v}>
                {v === 'all' ? 'All Status' : v.charAt(0).toUpperCase() + v.slice(1)}
              </option>
            ))}
          </select>
          <select className="inp" value={apSpec} onChange={(e) => { setApSpec(e.target.value); setApPage(1) }}>
            {SPECS.map((sp) => (
              <option key={sp} value={sp}>
                {sp}
              </option>
            ))}
          </select>
          <select className="inp" value={apSort} onChange={(e) => setApSort(e.target.value)}>
            {[
              ['date-desc', 'Date (Newest)'],
              ['date-asc', 'Date (Oldest)'],
              ['doctor', 'Doctor Name'],
              ['status', 'Status'],
            ].map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table>
            <thead>
              <tr>
                {['ID', 'Doctor', 'Specialty', 'Date', 'Time', 'Reason', 'Fee', 'Status', ''].map((h) => (
                  <th key={h || 'act'}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pagedApts.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: 36, color: 'var(--muted)' }}>
                    No appointments found
                  </td>
                </tr>
              ) : (
                pagedApts.map((a) => (
                  <tr key={a.id}>
                    <td style={{ color: 'var(--muted)', fontSize: 11 }}>{a.id}</td>
                    <td style={{ fontWeight: 600 }}>{a.doctor}</td>
                    <td style={{ color: 'var(--muted)' }}>{a.spec}</td>
                    <td style={{ color: 'var(--muted)' }}>{a.date}</td>
                    <td style={{ color: 'var(--muted)' }}>{a.time}</td>
                    <td style={{ color: 'var(--muted)', maxWidth: 130, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.reason}</td>
                    <td style={{ color: 'var(--pri)', fontWeight: 600 }}>₹{a.fee}</td>
                    <td>
                      <StatusBadge status={a.status} />
                    </td>
                    <td>
                      {a.status === 'upcoming' ? (
                        <button type="button" className="btn-danger" onClick={() => cancelApt(a.id)}>
                          Cancel
                        </button>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {apPages > 1 && (
          <div className="pg">
            <button type="button" className="pg-btn" disabled={apPageSafe === 1} onClick={() => setApPage((p) => p - 1)}>
              ← Prev
            </button>
            {Array.from({ length: apPages }, (_, i) => i + 1).map((p) => (
              <button key={p} type="button" className={`pg-btn${p === apPageSafe ? ' active' : ''}`} onClick={() => setApPage(p)}>
                {p}
              </button>
            ))}
            <button type="button" className="pg-btn" disabled={apPageSafe === apPages} onClick={() => setApPage((p) => p + 1)}>
              Next →
            </button>
          </div>
        )}
      </div>
    </>
  )

  const doctorsPage = (
    <>
      <div className="ph">
        <h1>Find a Doctor</h1>
        <p>
          {filteredDocs.length} doctor{filteredDocs.length !== 1 ? 's' : ''} found
        </p>
      </div>
      <div style={{ padding: '0 28px 28px' }}>
        <div className="filter-row" style={{ alignItems: 'center' }}>
          <input
            className="inp"
            value={docSearch}
            onChange={(e) => setDocSearch(e.target.value)}
            placeholder="🔍  Search by name..."
            style={{ width: 220 }}
          />
          <select className="inp" value={docSpec} onChange={(e) => setDocSpec(e.target.value)}>
            {SPECS.map((sp) => (
              <option key={sp} value={sp}>
                {sp}
              </option>
            ))}
          </select>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--muted)', cursor: 'pointer' }}>
            <input type="checkbox" checked={docAvail} onChange={(e) => setDocAvail(e.target.checked)} />
            Available only
          </label>
        </div>
        <div className="doc-grid">
          {filteredDocs.map((d) => (
            <div key={d.id} className="doc-card">
              <div style={{ position: 'absolute', top: 12, right: 12 }}>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 500,
                    padding: '2px 8px',
                    borderRadius: 10,
                    background: d.avail ? '#dcfce7' : '#fee2e2',
                    color: d.avail ? '#166534' : '#991b1b',
                  }}
                >
                  {d.avail ? 'Available' : 'Unavailable'}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 12, marginTop: 4 }}>
                <Avatar init={d.av} size={50} bg={d.bg} />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--tx)' }}>{d.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{d.spec}</div>
                </div>
              </div>
              <Stars rating={d.rating} />
              <div style={{ display: 'flex', gap: 14, marginTop: 10, marginBottom: 12, fontSize: 12, color: 'var(--muted)' }}>
                <span>🎓 {d.exp} yrs exp</span>
                <span>🕐 {d.slots.length} slots/day</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--pri)' }}>₹{d.fee}</span>
                <button
                  type="button"
                  disabled={!d.avail}
                  onClick={() => d.avail && goPage('book')}
                  style={{
                    padding: '7px 15px',
                    background: d.avail ? 'var(--pri)' : 'var(--border)',
                    color: d.avail ? '#fff' : 'var(--muted)',
                    border: 'none',
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: d.avail ? 'pointer' : 'not-allowed',
                  }}
                >
                  Book Now
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )

  let mainContent = dashboard
  if (page === 'book') mainContent = bookWizard
  else if (page === 'appointments') mainContent = appointmentsPage
  else if (page === 'doctors') mainContent = doctorsPage

  return (
    <div className={`app${dark ? ' dark' : ''}`}>
      <aside className="sb">
        <div className="sb-logo">
          <Avatar emoji="🏥" size={34} bg="#0d9488" />
          <span>MediBook</span>
        </div>
        <div className="sb-user">
          <Avatar init={userInitials(user.name)} size={36} bg="#0d9488" />
          <div>
            <div style={{ color: '#fff', fontSize: 13, fontWeight: 600 }}>{user.name}</div>
            <div style={{ color: '#64748b', fontSize: 11, textTransform: 'capitalize' }}>{user.role}</div>
          </div>
        </div>
        <nav className="sb-nav">
          {navLinks.map((l) => (
            <button key={l.id} type="button" className={`sb-btn${page === l.id ? ' active' : ''}`} onClick={() => goPage(l.id)}>
              <span style={{ fontSize: 15 }}>{l.ic}</span>
              {l.label}
            </button>
          ))}
        </nav>
        <div className="sb-bottom">
          <button type="button" className="sb-btn" onClick={() => setDark((d) => !d)}>
            <span style={{ fontSize: 15 }}>{dark ? '☀️' : '🌙'}</span>
            {dark ? 'Light mode' : 'Dark mode'}
          </button>
          <button type="button" className="sb-btn" onClick={logout} style={{ color: '#f87171' }}>
            <span style={{ fontSize: 15 }}>🚪</span>
            Logout
          </button>
        </div>
      </aside>
      <main className="main">{mainContent}</main>
    </div>
  )
}
