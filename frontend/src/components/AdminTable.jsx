export default function AdminTable({ guests, onReset }) {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768

  if (isMobile) {
    return (
      <div className="space-y-4">
        {guests.map(guest => (
          <div key={guest.rowIndex} className="bg-white rounded-lg shadow p-4 border border-gray-200">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="font-semibold text-gray-900">
                  {guest.title && `${guest.title} `}{guest.name} <span className="uppercase">{guest.lastName}</span>
                </p>
                {guest.organisation && (
                  <p className="text-sm text-gray-600 mt-1">{guest.organisation}</p>
                )}
              </div>
              <div className="text-right">
                {guest.checkedIn === 'Oui' && (
                  <span className="inline-block px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">✓ Enregistré</span>
                )}
              </div>
            </div>

            <div className="space-y-2 text-sm">
              {guest.participation && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Participation:</span>
                  <span className="font-medium">{guest.participation}</span>
                </div>
              )}
              {guest.plusOne && (
                <div className="flex justify-between">
                  <span className="text-gray-600">+1:</span>
                  <span className="font-medium">{guest.plusOne}</span>
                </div>
              )}
              {guest.checkedInAt && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Heure:</span>
                  <span className="font-medium">{guest.checkedInAt}</span>
                </div>
              )}
              {guest.operator && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Opérateur:</span>
                  <span className="font-medium">{guest.operator}</span>
                </div>
              )}
            </div>

            {guest.checkedIn === 'Oui' && (
              <button
                onClick={() => onReset(guest.rowIndex)}
                className="mt-3 w-full px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded border border-red-200"
              >
                Réinitialiser
              </button>
            )}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-x-auto border border-gray-200">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">Civilité</th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">Nom complet</th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">Organisation</th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">+1</th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">Participation</th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">Statut</th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">Heure</th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">Opérateur</th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {guests.map(guest => (
            <tr key={guest.rowIndex} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{guest.title || '—'}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {guest.name} <span className="font-bold">{guest.lastName.toUpperCase()}</span>
              </td>
              <td className="px-6 py-4 text-sm text-gray-600">{guest.organisation || '—'}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{guest.plusOne || '—'}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm">
                <span className={guest.participation === 'Oui' ? 'text-green-600' : 'text-red-600'}>
                  {guest.participation}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm">
                {guest.checkedIn === 'Oui' ? (
                  <span className="inline-block px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">✓ Enregistré</span>
                ) : (
                  <span className="inline-block px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full">En attente</span>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{guest.checkedInAt || '—'}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{guest.operator || '—'}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm">
                {guest.checkedIn === 'Oui' && (
                  <button
                    onClick={() => onReset(guest.rowIndex)}
                    className="text-red-600 hover:text-red-900 font-medium"
                  >
                    Réinit.
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
