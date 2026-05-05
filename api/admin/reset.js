import { resetCheckin, ensureColumns } from '../../lib/sheets.js'
import { extractAuthToken, verifyAdminPassword } from '../../lib/auth.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const token = extractAuthToken(req)
  if (!verifyAdminPassword(token)) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    await ensureColumns()

    const { rowIndex } = req.body

    if (!rowIndex) {
      return res.status(400).json({ error: 'Row index required' })
    }

    await resetCheckin(rowIndex)
    return res.json({ success: true })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Server error' })
  }
}
