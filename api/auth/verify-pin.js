import { verifyOperatorPin } from '../../lib/auth.js'

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { pin } = req.body

  if (!pin || pin.length !== 4) {
    return res.status(400).json({ error: 'Invalid PIN' })
  }

  if (verifyOperatorPin(pin)) {
    return res.json({ success: true })
  }

  return res.status(401).json({ error: 'Invalid PIN' })
}
