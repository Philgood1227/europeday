import { useState } from 'react'

export default function CheckInModal({ guest, operatorPin, onSuccess, onError, onClose }) {
  const [loading, setLoading] = useState(false)
  const isDeclined = guest.participation === 'Non'

  const handleConfirm = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/guests/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rowIndex: guest.rowIndex,
          operatorPin,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        onSuccess(data.guest, data.checkedInAt)
      } else if (res.status === 409) {
        onError('Déjà enregistré par un autre opérateur')
      } else {
        onError('Erreur lors de l\'enregistrement')
      }
    } catch (err) {
      onError('Erreur serveur')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="w-full max-w-lg bg-gray-900 rounded-lg shadow-xl border border-gray-800 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-gray-800 to-gray-900 px-6 py-4">
          <h2 className="text-xl font-bold text-white">
            {guest.title && <span>{guest.title} </span>}
            {guest.name} <span className="text-accent">{guest.lastName.toUpperCase()}</span>
          </h2>
        </div>

        {/* Content */}
        <div className="px-6 py-6 space-y-4">
          {guest.organisation && (
            <div>
              <p className="text-sm text-gray-400">Organisation</p>
              <p className="text-lg text-white font-medium">{guest.organisation}</p>
            </div>
          )}

          {guest.participation && (
            <div>
              <p className="text-sm text-gray-400">Participation</p>
              <p className="text-lg text-white font-medium">{guest.participation}</p>
            </div>
          )}

          {guest.plusOne && (
            <div>
              <p className="text-sm text-gray-400">+1 Accompagnant</p>
              <p className="text-lg text-white font-medium">
                {guest.plusOneTitle && `${guest.plusOneTitle} `}{guest.plusOne}
              </p>
            </div>
          )}

          {guest.primaryEmail && (
            <div>
              <p className="text-sm text-gray-400">Email</p>
              <p className="text-lg text-white font-medium break-all">{guest.primaryEmail}</p>
            </div>
          )}

          {isDeclined && (
            <div className="mt-6 p-4 bg-warning/20 border border-warning rounded-lg">
              <p className="text-warning font-semibold text-base">
                ⚠️ Cet invité avait décliné l'invitation
              </p>
              <p className="text-warning/80 text-sm mt-2">
                Confirmer quand même ?
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="px-6 py-4 bg-gray-800/50 flex flex-col md:flex-row gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 btn-secondary"
          >
            Annuler
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="flex-1 btn-primary"
          >
            {loading ? 'Enregistrement...' : '✓ Valider l\'entrée'}
          </button>
        </div>
      </div>
    </div>
  )
}
