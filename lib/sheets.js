import { google } from 'googleapis'

const sheets = google.sheets('v4')

const COLUMN_MAP = {
  type: 'B',
  section: 'C',
  organisation: 'D',
  title: 'E',
  name: 'F',
  lastName: 'G',
  plusOneTitle: 'H',
  primaryEmail: 'I',
  generalEmail: 'J',
  secretary: 'K',
  participation: 'L',
  comments: 'M',
  solved: 'N',
  plusOne: 'O',
  checkedIn: 'P',
  checkedInAt: 'Q',
  operator: 'R',
}

let authClient = null

function getAuthClient() {
  if (authClient) return authClient

  const serviceAccountKey = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON)
  authClient = new google.auth.GoogleAuth({
    credentials: serviceAccountKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
  return authClient
}

async function getSheetValues(range) {
  const auth = getAuthClient()
  const res = await sheets.spreadsheets.values.get({
    auth,
    spreadsheetId: process.env.GOOGLE_SHEET_ID,
    range,
  })
  return res.data.values || []
}

async function updateSheetValues(range, values) {
  const auth = getAuthClient()
  await sheets.spreadsheets.values.update({
    auth,
    spreadsheetId: process.env.GOOGLE_SHEET_ID,
    range,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values },
  })
}

async function ensureColumns() {
  const headerRow = await getSheetValues('1:1')
  if (!headerRow[0]) return

  const headers = headerRow[0]
  const headerMap = {}
  headers.forEach((header, idx) => {
    headerMap[header] = String.fromCharCode(65 + idx)
  })

  const updates = []
  const columnToAdd = [
    { name: 'Checked-in', col: 'P' },
    { name: 'Heure d\'arrivée', col: 'Q' },
    { name: 'Opérateur', col: 'R' },
  ]

  for (const { name, col } of columnToAdd) {
    const colIndex = col.charCodeAt(0) - 65
    if (!headers[colIndex]) {
      updates.push(name)
    }
  }

  if (updates.length > 0) {
    const newHeaders = [...headers]
    let colIdx = 0
    for (const { name, col } of columnToAdd) {
      const idx = col.charCodeAt(0) - 65
      if (idx >= newHeaders.length) {
        newHeaders[idx] = name
      }
    }
    await updateSheetValues('1:1', [newHeaders])
  }
}

async function readGuests() {
  const values = await getSheetValues('A:R')
  if (values.length === 0) return []

  const headers = values[0] || []
  const guests = []

  for (let i = 1; i < values.length; i++) {
    const row = values[i] || []

    if (!row[6]) continue // Skip if no last name

    const guest = {
      rowIndex: i + 1,
      type: row[1] || '',
      section: row[2] || '',
      organisation: row[3] || '',
      title: row[4] || '',
      name: row[5] || '',
      lastName: row[6] || '',
      plusOneTitle: row[7] || '',
      primaryEmail: row[8] || '',
      generalEmail: row[9] || '',
      secretary: row[10] || '',
      participation: row[11] || '',
      comments: row[12] || '',
      solved: row[13] || '',
      plusOne: row[14] || '',
      checkedIn: row[15] || '',
      checkedInAt: row[16] || '',
      operator: row[17] || '',
    }

    guests.push(guest)
  }

  return guests
}

async function writeCheckin(rowIndex, time, operatorPin) {
  const range = `P${rowIndex}:R${rowIndex}`
  const values = [['Oui', time, operatorPin]]
  await updateSheetValues(range, values)
}

async function resetCheckin(rowIndex) {
  const range = `P${rowIndex}:R${rowIndex}`
  const values = [[]]
  await updateSheetValues(range, values)
}

async function getGuestRow(rowIndex) {
  const range = `${rowIndex}:${rowIndex}`
  const values = await getSheetValues(range)
  if (values.length === 0) return null

  const row = values[0] || []
  return {
    rowIndex,
    type: row[1] || '',
    section: row[2] || '',
    organisation: row[3] || '',
    title: row[4] || '',
    name: row[5] || '',
    lastName: row[6] || '',
    plusOneTitle: row[7] || '',
    primaryEmail: row[8] || '',
    generalEmail: row[9] || '',
    secretary: row[10] || '',
    participation: row[11] || '',
    comments: row[12] || '',
    solved: row[13] || '',
    plusOne: row[14] || '',
    checkedIn: row[15] || '',
    checkedInAt: row[16] || '',
    operator: row[17] || '',
  }
}

export { readGuests, writeCheckin, resetCheckin, ensureColumns, getGuestRow }
