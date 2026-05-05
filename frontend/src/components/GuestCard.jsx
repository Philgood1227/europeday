export default function GuestCard({ guest, onClick }) {
  const isCheckedIn = guest.checkedIn === 'Oui'
  const isDeclined = guest.participation === 'Non'

  const cardClass = `card-guest ${isCheckedIn ? 'checked-in' : 'available'} ${isDeclined ? 'declined' : ''}`

  return (
    <div
      onClick={!isCheckedIn ? onClick : undefined}
      className={cardClass}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <p className="text-xl md:text-2xl font-semibold text-white mb-1">
            {guest.title && <span className="text-gray-400 text-sm">{guest.title} </span>}
            {guest.name}
          </p>
          <p className="text-2xl md:text-3xl font-bold uppercase mb-2">
            {guest.lastName}
          </p>

          {guest.organisation && (
            <p className="text-sm text-gray-400 mb-2">{guest.organisation}</p>
          )}

          {guest.plusOne && (
            <p className="text-sm text-accent">
              +1 : {guest.plusOneTitle ? `${guest.plusOneTitle} ` : ''}{guest.plusOne}
            </p>
          )}
        </div>

        <div className="flex flex-col items-end gap-2">
          {isCheckedIn ? (
            <>
              <div className="text-3xl">✅</div>
              <p className="text-xs text-gray-400 text-right">
                Enregistré à {guest.checkedInAt}
              </p>
              {guest.operator && (
                <p className="text-xs text-gray-500 text-right">Op. {guest.operator}</p>
              )}
            </>
          ) : (
            <div className="text-3xl">⬜</div>
          )}
        </div>
      </div>

      {isDeclined && !isCheckedIn && (
        <div className="mt-4 p-3 bg-warning/10 border-l-4 border-warning rounded">
          <p className="text-sm text-warning font-semibold">
            ⚠️ Avait décliné l'invitation
          </p>
        </div>
      )}
    </div>
  )
}
