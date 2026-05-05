import { writeCheckin, getGuestRow, ensureColumns } from '../../lib/sheets.js'
import { verifyOperatorPin } from '../../lib/auth.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    await ensureColumns()

    const { rowIndex, operatorPin } = req.body

    if (!rowIndex || !operatorPin) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    if (!verifyOperatorPin(operatorPin)) {
      return res.status(401).json({ error: 'Invalid PIN' })
    }

    // Check if already checked in
    const guest = await getGuestRow(rowIndex)
    if (!guest) {
      return res.status(404).json({ error: 'Guest not found' })
    }

    if (guest.checkedIn === 'Oui') {
      return res.status(409).json({ error: 'Déjà enregistré' })
    }

    // Write check-in
    const now = new Date()
    const time = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0')
    const pinIdentifier = operatorPin.slice(-2) // Last 2 digits for anonymity

    await writeCheckin(rowIndex, time, pinIdentifier)

    // Read updated guest
    const updatedGuest = await getGuestRow(rowIndex)

    return res.json({
      success: true,
      guest: updatedGuest,
      checkedInAt: time,
    })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Server error' })
  }
}
