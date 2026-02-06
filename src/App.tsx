import { useEffect, useState } from 'react'
import type { SheetEntry } from './api'
import { fetchEntries, submitEntry } from './api'
import HappyWheel from './happy_wheels'
import './App.css'

const TOTAL = 99
const NUMBERS = Array.from({ length: TOTAL }, (_, i) => i + 1)

export default function App() {
  const [view, setView] = useState<'form' | 'wheel'>('form')
  const [entries, setEntries] = useState<SheetEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [team, setTeam] = useState('')
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  const takenSet = new Set(entries.map((e) => e.number))
  const namesUsed = new Set(entries.map((e) => e.name.trim().toLowerCase()))

  const loadData = async () => {
    setLoading(true)
    const res = await fetchEntries()
    setLoading(false)
    if (res.ok) setEntries(res.data)
    else setMessage({ type: 'error', text: res.error })
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleSelectNumber = (n: number) => {
    if (takenSet.has(n)) return
    setSelectedNumber((prev) => (prev === n ? null : n))
    setMessage(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedName = name.trim()
    const trimmedTeam = team.trim()

    if (!trimmedName) {
      setMessage({ type: 'error', text: 'Vui lòng nhập tên của bạn.' })
      return
    }
    if (!trimmedTeam) {
      setMessage({ type: 'error', text: 'Vui lòng nhập tên team.' })
      return
    }
    if (selectedNumber === null) {
      setMessage({ type: 'error', text: 'Vui lòng chọn một số.' })
      return
    }
    if (namesUsed.has(trimmedName.toLowerCase())) {
      setMessage({ type: 'error', text: 'Tên này đã chọn số rồi. Mỗi người chỉ được chọn một số.' })
      return
    }
    if (takenSet.has(selectedNumber)) {
      setMessage({ type: 'error', text: 'Số này đã được chọn. Vui lòng chọn số khác.' })
      return
    }

    setSubmitting(true)
    setMessage(null)
    const res = await submitEntry(trimmedName, trimmedTeam, selectedNumber)
    setSubmitting(false)

    if (res.ok) {
      setEntries(res.data)
      setName('')
      setTeam('')
      setSelectedNumber(null)
      setMessage({ type: 'success', text: 'Đã ghi nhận số của bạn!' })
    } else {
      setMessage({ type: 'error', text: res.error })
    }
  }

  if (loading) {
    return (
      <div className="app">
        <div className="loading">Đang tải danh sách số…</div>
      </div>
    )
  }

  // Show Lucky Wheel
  if (view === 'wheel') {
    return (
      <>
        <div style={{
          position: 'fixed',
          top: '1rem',
          left: '1rem',
          zIndex: 9999
        }}>
          <button
            onClick={() => setView('form')}
            style={{
              padding: '0.75rem 1.5rem',
              background: 'linear-gradient(135deg, #667eea, #764ba2)',
              border: 'none',
              borderRadius: '8px',
              color: 'white',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: '0.9rem',
              boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
            }}
          >
            ← Quay lại chọn số
          </button>
        </div>
        <HappyWheel />
      </>
    );
  }

  return (
    <div className="app">
      <div style={{
        position: 'fixed',
        top: '1rem',
        right: '1rem',
        zIndex: 9999
      }}>
        <button
          onClick={() => setView('wheel')}
          style={{
            padding: '0.75rem 1.5rem',
            background: 'linear-gradient(135deg, #ffd700, #ffed4e)',
            border: 'none',
            borderRadius: '8px',
            color: '#764ba2',
            fontWeight: 700,
            cursor: 'pointer',
            fontSize: '0.9rem',
            boxShadow: '0 4px 15px rgba(255, 215, 0, 0.4)'
          }}
        >
          🎡 Vòng quay may mắn
        </button>
      </div>
      <header className="header">
        <h1>Chọn số may mắn</h1>
        <p>Chọn một số từ 1 đến 99. Mỗi người chỉ được chọn một số.</p>
      </header>

      <form className="form-card" onSubmit={handleSubmit}>
        <label htmlFor="name">Tên của bạn</label>
        <input
          id="name"
          type="text"
          placeholder="Nhập tên"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setMessage(null)
          }}
          disabled={submitting}
          autoComplete="name"
        />

        <label htmlFor="team">Tên Team</label>
        <input
          id="team"
          type="text"
          placeholder="Nhập tên team (VD: Marketing, Sale...)"
          value={team}
          onChange={(e) => {
            setTeam(e.target.value)
            setMessage(null)
          }}
          disabled={submitting}
        />

        <label>Chọn một số (số đã chọn sẽ không hiển thị)</label>
        <div className="number-grid">
          {NUMBERS.map((n) => {
            const taken = takenSet.has(n)
            const selected = selectedNumber === n
            return (
              <button
                key={n}
                type="button"
                className={`num-btn ${selected ? 'selected' : ''}`}
                disabled={taken}
                onClick={() => handleSelectNumber(n)}
                title={taken ? `Đã được chọn` : `Chọn số ${n}`}
              >
                {n}
              </button>
            );
          })}
        </div>
        <p className="refresh-hint">Số đã có người chọn sẽ bị ẩn (màu xám).</p>

        <button
          type="submit"
          className="submit-btn"
          disabled={submitting || !name.trim() || !team.trim() || selectedNumber === null}
        >
          {submitting ? 'Đang gửi…' : 'Xác nhận chọn số'}
        </button>

        {message && (
          <div className={`message ${message.type}`} role="alert">
            {message.text}
          </div>
        )}
      </form>
    </div>
  )
}
