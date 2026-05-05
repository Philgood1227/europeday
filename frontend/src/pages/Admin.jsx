import { useState, useEffect, useCallback } from 'react'
import AdminTable from '../components/AdminTable'

export default function Admin({ password, onLogout }) {
  const [guests, setGuests] = useState([])
  const [filteredGuests, setFilteredGuests] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [lastUpdate, setLastUpdate] = useState(new Date())
  const [stats, setStats] = useState({ total: 0, checkedIn: 0, plusOne: 0, declined: 0, pending: 0 })

  const fetchGuests = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/guests', {
        headers: { Authorization: `Bearer ${password}` },
      })
      if (res.ok) {
        const data = await res.json()
        setGuests(data)
        calculateStats(data)
        setLastUpdate(new Date())
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [password])

  useEffect(() => {
    fetchGuests()
    const interval = setInterval(fetchGuests, 5000)
    return () => clearInterval(interval)
  }, [fetchGuests])

  useEffect(() => {
    applyFilters(guests, filter, searchQuery)
  }, [guests, filter, searchQuery])

  const calculateStats = (guestList) => {
    const total = guestList.length
    const checkedIn = guestList.filter(g => g.checkedIn === 'Oui').length
    const declined = guestList.filter(g => g.participation === 'Non').length
    const pending = total - checkedIn
    const plusOneCount = guestList.filter(g => g.plusOne && g.plusOne.trim()).length

    setStats({ total, checkedIn, plusOne: plusOneCount, declined, pending })
  }

  const applyFilters = (guestList, filterType, query) => {
    let filtered = guestList

    if (filterType === 'checkedIn') {
      filtered = filtered.filter(g => g.checkedIn === 'Oui')
    } else if (filterType === 'pending') {
      filtered = filtered.filter(g => g.checkedIn !== 'Oui')
    } else if (filterType === 'declined') {
      filtered = filtered.filter(g => g.participation === 'Non')
    }

    if (query) {
      const q = query.toLowerCase()
      filtered = filtered.filter(
        g => g.lastName.toLowerCase().includes(q) ||
             g.name.toLowerCase().includes(q) ||
             (g.organisation && g.organisation.toLowerCase().includes(q))
      )
    }

    setFilteredGuests(filtered)
  }

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter)
    applyFilters(guests, newFilter, searchQuery)
  }

  const handleSearchChange = (query) => {
    setSearchQuery(query)
    applyFilters(guests, filter, query)
  }

  const handleReset = async (rowIndex) => {
    if (!confirm('Réinitialiser cet enregistrement ?')) return

    try {
      const res = await fetch('/api/admin/reset', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${password}`,
        },
        body: JSON.stringify({ rowIndex, password }),
      })
      if (res.ok) {
        fetchGuests()
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleExport = async () => {
    try {
      const res = await fetch('/api/admin/export', {
        headers: { Authorization: `Bearer ${password}` },
      })
      if (res.ok) {
        const blob = await res.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `checkin-${new Date().toISOString().split('T')[0]}.csv`
        a.click()
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleRefresh = () => {
    fetchGuests()
  }

  const formatTime = (date) => {
    const now = new Date()
    const diff = Math.floor((now - date) / 1000)
    if (diff < 60) return 'à l\'instant'
    if (diff < 3600) return `il y a ${Math.floor(diff / 60)}m`
    return `il y a ${Math.floor(diff / 3600)}h`
  }

  const checkInRate = stats.total > 0 ? Math.round((stats.checkedIn / stats.total) * 100) : 0

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 flex-shrink-0">
        <div className="px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
            <button
              onClick={onLogout}
              className="px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-300"
            >
              Déconnexion
            </button>
          </div>

          {/* Compact Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
            <div className="bg-blue-50 rounded-lg p-2">
              <p className="text-xs text-gray-600">Total</p>
              <p className="text-lg font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-2">
              <p className="text-xs text-gray-600">Enregistrés</p>
              <p className="text-lg font-bold text-green-600">{stats.checkedIn}</p>
              <p className="text-xs text-gray-500">{checkInRate}%</p>
            </div>
            <div className="bg-yellow-50 rounded-lg p-2">
              <p className="text-xs text-gray-600">En attente</p>
              <p className="text-lg font-bold text-yellow-600">{stats.pending}</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-2">
              <p className="text-xs text-gray-600">+1</p>
              <p className="text-lg font-bold text-purple-600">{stats.plusOne}</p>
            </div>
          </div>

          {/* Compact Progress Bar */}
          <div className="mb-3">
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-green-500 h-2 transition-all"
                style={{ width: `${checkInRate}%` }}
              />
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-2">
            <div className="flex flex-col md:flex-row gap-2 items-stretch md:items-center">
              <button
                onClick={handleExport}
                className="px-3 py-1 text-sm bg-blue-600 text-white font-medium rounded hover:bg-blue-700 transition-colors"
              >
                📥 CSV
              </button>
              <button
                onClick={handleRefresh}
                className="px-3 py-1 text-sm bg-gray-600 text-white font-medium rounded hover:bg-gray-700 transition-colors"
              >
                🔄 Rafraîchir
              </button>
              <p className="text-xs text-gray-500">Maj. : {formatTime(lastUpdate)}</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-gray-200 overflow-x-auto">
              {[
                { id: 'all', label: 'Tous' },
                { id: 'pending', label: 'En attente' },
                { id: 'checkedIn', label: 'Enregistrés' },
                { id: 'declined', label: 'Déclinés' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => handleFilterChange(tab.id)}
                  className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                    filter === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search */}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Rechercher..."
              className="input-field w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </header>

      {/* Main Content Area - Scrollable */}
      <main className="flex-1 overflow-y-auto">
        <div className="px-4 sm:px-6 lg:px-8 py-4">
          {loading ? (
            <p className="text-gray-500 text-center py-12">Chargement...</p>
          ) : filteredGuests.length === 0 ? (
            <p className="text-gray-500 text-center py-12">Aucun résultat</p>
          ) : (
            <AdminTable guests={filteredGuests} onReset={handleReset} />
          )}
        </div>
      </main>
    </div>
  )
}
