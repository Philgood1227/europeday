export function verifyOperatorPin(pin) {
  return pin === process.env.OPERATOR_PIN
}

export function verifyAdminPassword(password) {
  return password === process.env.ADMIN_PASSWORD
}

export function extractAuthToken(req) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }
  return authHeader.substring(7)
}

export function requireAdminAuth(req, res, next) {
  const token = extractAuthToken(req)
  if (!verifyAdminPassword(token)) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  next()
}
