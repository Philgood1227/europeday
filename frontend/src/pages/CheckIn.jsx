import { useState, useEffect, useRef } from 'react'
import GuestCard from '../components/GuestCard'
import CheckInModal from '../components/CheckInModal'
import FlashFeedback from '../components/FlashFeedback'

export default function CheckIn({ operatorPin, onLogout }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedGuest, setSelectedGuest] = useState(null)
  const [flash, setFlash] = useState(null)
  const [livePolling, setLivePolling] = useState(false)
  const [lastUpdate, setLastUpdate] = useState(new Date())
  const searchInputRef = useRef(null)
  const pollIntervalRef = useRef(null)

  useEffect(() => {
    searchInputRef.current?.focus()
  }, [])

  useEffect(() => {
    if (query.length === 0) {
      setResults([])
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current)
        pollIntervalRef.current = null
      }
      return
    }

    const debounceTimer = setTimeout(() => {
      performSearch(query)
    }, 200)

    return () => clearTimeout(debounceTimer)
  }, [query])

  const performSearch = async (searchQuery) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/guests/search?q=${encodeURIComponent(searchQuery)}`)
      if (res.ok) {
        const guests = await res.json()
        setResults(guests)
        setLastUpdate(new Date())
        setLivePolling(true)

        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current)
        }
        pollIntervalRef.current = setInterval(() => {
          fetch(`/api/guests/search?q=${encodeURIComponent(searchQuery)}`)
            .then(r => r.ok && r.json())
            .then(guests => {
              if (guests) {
                setResults(guests)
                setLastUpdate(new Date())
              }
            })
            .catch(() => {})
        }, 3000)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleCheckInSuccess = (guest, checkedInAt) => {
    setFlash({ type: 'success', message: `${guest.name} ${guest.lastName} enregistré à ${checkedInAt}` })
    setSelectedGuest(null)
    performSearch(query)
    setTimeout(() => setFlash(null), 3000)
  }

  const handleCheckInError = (message) => {
    setFlash({ type: 'error', message })
    setSelectedGuest(null)
    setTimeout(() => setFlash(null), 3000)
  }

  const handlePullToRefresh = () => {
    if (query) {
      performSearch(query)
    }
  }

  const formatTime = (date) => {
    const now = new Date()
    const diff = Math.floor((now - date) / 1000)
    if (diff < 60) return 'à l\'instant'
    if (diff < 3600) return `il y a ${Math.floor(diff / 60)}m`
    if (diff < 86400) return `il y a ${Math.floor(diff / 3600)}h`
    return `il y a ${Math.floor(diff / 86400)}j`
  }

  return (
    <div className="min-h-screen bg-dark pb-20">
      <header className="sticky top-0 bg-dark border-b border-gray-800 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-accent">Check-in</h1>
            <div className="flex items-center gap-2">
              {livePolling && (
                <>
                  <span className="w-2 h-2 bg-accent rounded-full pulse-dot"></span>
                  <span className="text-xs text-gray-400">Live</span>
                </>
              )}
            </div>
          </div>

          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher par nom de famille..."
            className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white text-lg focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
          />

          {query && (
            <p className="text-xs text-gray-500 mt-2">
              {loading ? 'Recherche...' : `${results.length} résultat${results.length !== 1 ? 's' : ''} • ${formatTime(lastUpdate)}`}
            </p>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {query === '' ? (
          <div className="text-center text-gray-500 py-12">
            <p className="text-lg">Entrez un nom pour commencer</p>
          </div>
        ) : loading && results.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            <p>Recherche en cours...</p>
          </div>
        ) : results.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            <p>Aucun résultat trouvé</p>
          </div>
        ) : (
          <div className="space-y-4">
            {results.map(guest => (
              <GuestCard
                key={guest.rowIndex}
                guest={guest}
                onClick={() => setSelectedGuest(guest)}
              />
            ))}
          </div>
        )}
      </main>

      {selectedGuest && (
        <CheckInModal
          guest={selectedGuest}
          operatorPin={operatorPin}
          onSuccess={handleCheckInSuccess}
          onError={handleCheckInError}
          onClose={() => setSelectedGuest(null)}
        />
      )}

      {flash && (
        <FlashFeedback type={flash.type} message={flash.message} />
      )}

      <button
        onClick={onLogout}
        className="fixed bottom-4 right-4 px-4 py-2 bg-gray-700 text-white text-sm rounded-lg hover:bg-gray-600 transition-colors"
      >
        Déconnexion
      </button>
    </div>
  )
}
