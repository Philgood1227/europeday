import http from 'http'
import { fileURLToPath } from 'url'
import { dirname } from 'path'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const __dirname = dirname(fileURLToPath(import.meta.url))

// Import all API handlers
let configHandler, verifyPinHandler, verifyAdminHandler, searchHandler, checkinHandler
let adminGuestsHandler, adminResetHandler, adminExportHandler, adminRefreshHandler

try {
  configHandler = (await import('./config.js')).default
  verifyPinHandler = (await import('./auth/verify-pin.js')).default
  verifyAdminHandler = (await import('./auth/verify-admin.js')).default
  searchHandler = (await import('./guests/search.js')).default
  checkinHandler = (await import('./guests/checkin.js')).default
  adminGuestsHandler = (await import('./admin/guests.js')).default
  adminResetHandler = (await import('./admin/reset.js')).default
  adminExportHandler = (await import('./admin/export.js')).default
  adminRefreshHandler = (await import('./admin/refresh.js')).default
  console.log('✓ Tous les handlers importés avec succès')
} catch (err) {
  console.error('❌ Erreur lors de l\'import des handlers:', err.message)
  process.exit(1)
}

const server = http.createServer(async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (req.method === 'OPTIONS') {
    res.writeHead(200)
    res.end()
    return
  }

  const url = new URL(req.url, `http://${req.headers.host}`)
  const path = url.pathname
  const searchParams = url.searchParams

  try {
    // Parse body for POST requests
    let body = ''
    if (req.method === 'POST' || req.method === 'PUT') {
      body = await new Promise((resolve, reject) => {
        let data = ''
        req.on('data', chunk => (data += chunk))
        req.on('end', () => resolve(data))
        req.on('error', reject)
      })
    }

    // Mock request and response objects
    const mockReq = {
      method: req.method,
      url: req.url,
      headers: req.headers,
      query: Object.fromEntries(searchParams),
      body: body ? JSON.parse(body) : {},
    }

    let responseData = null
    let statusCode = 200
    let responseHeaders = { 'Content-Type': 'application/json' }
    let isHeadersWritten = false

    const mockRes = {
      status: (code) => ({
        json: (data) => {
          statusCode = code
          responseData = JSON.stringify(data)
        },
      }),
      json: (data) => {
        responseData = JSON.stringify(data)
      },
      setHeader: (key, value) => {
        responseHeaders[key] = value
      },
      send: (data) => {
        responseData = data
      },
      writeHead: (code, headers) => {
        statusCode = code
        Object.assign(responseHeaders, headers)
        isHeadersWritten = true
      },
      end: (data) => {
        if (data) responseData = data
      },
    }

    // Route handling
    if (path === '/api/config') {
      await configHandler(mockReq, mockRes)
    } else if (path === '/api/auth/verify-pin') {
      await verifyPinHandler(mockReq, mockRes)
    } else if (path === '/api/auth/verify-admin') {
      await verifyAdminHandler(mockReq, mockRes)
    } else if (path === '/api/guests/search') {
      await searchHandler(mockReq, mockRes)
    } else if (path === '/api/guests/checkin') {
      await checkinHandler(mockReq, mockRes)
    } else if (path === '/api/admin/guests') {
      await adminGuestsHandler(mockReq, mockRes)
    } else if (path === '/api/admin/reset') {
      await adminResetHandler(mockReq, mockRes)
    } else if (path === '/api/admin/export') {
      await adminExportHandler(mockReq, mockRes)
    } else if (path === '/api/admin/refresh') {
      await adminRefreshHandler(mockReq, mockRes)
    } else {
      statusCode = 404
      responseData = JSON.stringify({ error: 'Not found' })
    }

    if (!isHeadersWritten) {
      res.writeHead(statusCode, responseHeaders)
    }
    res.end(responseData)
  } catch (err) {
    console.error('\n❌ SERVER ERROR:')
    console.error('Path:', path)
    console.error('Message:', err.message)
    console.error('Stack:', err.stack)
    console.error('\n')
    res.writeHead(500, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Internal server error', message: err.message }))
  }
})

const PORT = process.env.PORT || 3001
server.listen(PORT, () => {
  console.log(`Dev server running on http://localhost:${PORT}`)
  console.log(`Frontend: http://localhost:5173`)
})
