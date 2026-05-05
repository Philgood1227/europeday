import Fuse from 'fuse.js'
import { readGuests, ensureColumns } from '../../lib/sheets.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    await ensureColumns()

    const { q } = req.query
    const guests = await readGuests()

    if (!q || q.trim() === '') {
      return res.json(guests)
    }

    const fuse = new Fuse(guests, {
      keys: ['lastName'],
      threshold: 0.35,
      minMatchCharLength: 1,
    })

    const results = fuse.search(q).map(r => r.item).slice(0, 10)

    return res.json(results)
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Server error' })
  }
}
