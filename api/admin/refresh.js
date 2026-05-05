import { extractAuthToken, verifyAdminPassword } from '../../lib/auth.js'

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const token = extractAuthToken(req)
  if (!verifyAdminPassword(token)) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  return res.json({
    message: 'Les fonctions serverless lisent toujours en temps réel.',
  })
}
