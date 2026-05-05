import { readGuests, ensureColumns } from '../../lib/sheets.js'
import { extractAuthToken, verifyAdminPassword } from '../../lib/auth.js'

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
    return res.json(guests)
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Server error' })
  }
}
