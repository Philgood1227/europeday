export default function handler(req, res) {
  res.json({
    eventName: process.env.EVENT_NAME || 'Event',
  })
}
