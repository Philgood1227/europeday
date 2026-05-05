import { readGuests, ensureColumns } from '../../lib/sheets.js'
import { extractAuthToken, verifyAdminPassword } from '../../lib/auth.js'

function escapeCsvField(field) {
  if (!field) return ''
  const str = String(field)
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const token = extractAuthToken(req)
  if (!verifyAdminPassword(token)) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    await ensureColumns()
    const guests = await readGuests()

    const headers = [
      'Type',
      'Section',
      'Organisation',
      'Titre',
      'Prénom',
      'Nom',
      'Participation',
      '+1',
      'Enregistré',
      'Heure',
      'Opérateur',
    ]

    const rows = guests.map(g => [
      escapeCsvField(g.type),
      escapeCsvField(g.section),
      escapeCsvField(g.organisation),
      escapeCsvField(g.title),
      escapeCsvField(g.name),
      escapeCsvField(g.lastName),
      escapeCsvField(g.participation),
      escapeCsvField(g.plusOne),
      escapeCsvField(g.checkedIn === 'Oui' ? 'Oui' : 'Non'),
      escapeCsvField(g.checkedInAt),
      escapeCsvField(g.operator),
    ])

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n')

    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', 'attachment; filename="checkin.csv"')
    res.send(csv)
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Server error' })
  }
}
