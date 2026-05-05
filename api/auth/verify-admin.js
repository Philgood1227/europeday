import { verifyAdminPassword } from '../../lib/auth.js'

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { password } = req.body

  if (!password) {
    return res.status(400).json({ error: 'Password required' })
  }

  if (verifyAdminPassword(password)) {
    return res.json({ success: true })
  }

  return res.status(401).json({ error: 'Invalid password' })
}
