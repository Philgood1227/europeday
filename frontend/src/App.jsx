import { useState, useEffect } from 'react'
import CheckIn from './pages/CheckIn'
import Admin from './pages/Admin'

export default function App() {
  const [route, setRoute] = useState('loading')
  const [operatorPin, setOperatorPin] = useState(null)
  const [adminPassword, setAdminPassword] = useState(null)

  useEffect(() => {
    const handleRouteChange = () => {
      const path = window.location.pathname
      if (path.includes('admin')) {
        setRoute('admin')
      } else {
        setRoute('checkin')
      }
    }

    handleRouteChange()
    window.addEventListener('popstate', handleRouteChange)
    return () => window.removeEventListener('popstate', handleRouteChange)
  }, [])

  if (route === 'loading') return null

  if (route === 'admin' && !adminPassword) {
    return <AdminLogin onLogin={setAdminPassword} />
  }

  if (route === 'checkin' && !operatorPin) {
    return <CheckInPin onSuccess={setOperatorPin} />
  }

  if (route === 'admin') {
    return <Admin password={adminPassword} onLogout={() => {
      setAdminPassword(null)
      window.history.pushState(null, '', '/admin')
      window.location.reload()
    }} />
  }

  return <CheckIn operatorPin={operatorPin} onLogout={() => {
    setOperatorPin(null)
    window.history.pushState(null, '', '/')
    window.location.reload()
  }} />
}

function CheckInPin({ onSuccess }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [shaking, setShaking] = useState(false)
  const [eventName, setEventName] = useState('')

  useEffect(() => {
    fetch('/api/config')
      .then(r => r.json())
      .then(data => setEventName(data.eventName || 'Event'))
      .catch(() => setEventName('Event'))
  }, [])

  const handleDigit = (digit) => {
    if (pin.length < 4) {
      const newPin = pin + digit
      setPin(newPin)
      if (newPin.length === 4) {
        setTimeout(() => verifyPin(newPin), 100)
      }
    }
  }

  const verifyPin = async (pinToVerify) => {
    try {
      const res = await fetch('/api/auth/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinToVerify }),
      })
      if (res.ok) {
        onSuccess(pinToVerify)
      } else {
        setError('Code incorrect')
        setShaking(true)
        setPin('')
        setTimeout(() => setShaking(false), 300)
        setTimeout(() => setError(''), 3000)
      }
    } catch (err) {
      setError('Erreur serveur')
      setShaking(true)
      setPin('')
      setTimeout(() => setShaking(false), 300)
    }
  }

  const handleBackspace = () => {
    setPin(pin.slice(0, -1))
  }

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center p-4">
      <div className={`max-w-sm w-full text-center ${shaking ? 'shake' : ''}`}>
        <h1 className="text-3xl md:text-4xl font-bold mb-2 text-accent">{eventName}</h1>
        <p className="text-xl text-gray-400 mb-8">Scan ou code PIN</p>

        <div className="mb-8">
          <div className="flex justify-center gap-4 mb-8">
            {[0, 1, 2, 3].map(i => (
              <div
                key={i}
                className="w-3 h-3 rounded-full bg-accent"
                style={{ opacity: pin.length > i ? 1 : 0.2 }}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-3 mb-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <button
              key={num}
              onClick={() => handleDigit(String(num))}
              className="numpad-button bg-accent text-black font-bold rounded-lg hover:bg-green-400 transition-colors"
            >
              {num}
            </button>
          ))}
          <button
            onClick={() => handleDigit('0')}
            className="col-span-2 numpad-button bg-accent text-black font-bold rounded-lg hover:bg-green-400 transition-colors"
          >
            0
          </button>
          <button
            onClick={handleBackspace}
            className="numpad-button bg-gray-700 text-white font-bold rounded-lg hover:bg-gray-600 transition-colors"
          >
            ←
          </button>
        </div>

        {error && (
          <p className="text-warning text-lg font-semibold">{error}</p>
        )}
      </div>
    </div>
  )
}

function AdminLogin({ onLogin }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/auth/verify-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      if (res.ok) {
        onLogin(password)
      } else {
        setError('Mot de passe incorrect')
        setPassword('')
      }
    } catch (err) {
      setError('Erreur serveur')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="max-w-sm w-full bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin</h1>
        <p className="text-gray-600 mb-6">Connexion sécurisée</p>

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Mot de passe"
          className="input-field w-full px-4 py-3 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:border-blue-500"
          disabled={loading}
          autoFocus
        />

        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {loading ? 'Connexion...' : 'Se connecter'}
        </button>
      </form>
    </div>
  )
}
