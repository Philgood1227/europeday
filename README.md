# Event Check-in Application

A production-ready real-time event check-in system built with React, Vite, Node.js serverless functions, and Google Sheets as the database.

## Features

- **Real-time operator check-in** with fuzzy search
- **Multi-operator support** via 4-digit PIN
- **Admin dashboard** with stats, filtering, and CSV export
- **Google Sheets integration** — single source of truth
- **Fully responsive design** — works on mobile, tablet, laptop
- **Real-time polling** with 3-second refresh
- **Dark theme** for operators, light theme for admin
- **Live status indicators** with automatic updates

## Tech Stack

- **Frontend**: React 18, Vite, TailwindCSS, Fuse.js
- **Backend**: Node.js serverless functions (Vercel)
- **Database**: Google Sheets API v4
- **Deployment**: Vercel

## Setup

### 1. Google Cloud Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable **Google Sheets API** in the project
4. Create a **Service Account** (API & Services → Credentials → Create Service Account)
5. Generate a **JSON key** for the service account
6. Keep the JSON key for later

### 2. Google Sheet Setup

1. Create a new Google Sheet
2. Share it with the service account email address (rôle: Éditeur / Editor)
3. Ensure these columns exist in the first row:
   - A: (index)
   - B: Type
   - C: EUDEL Section
   - D: Country/Organisation
   - E: Title
   - F: Name
   - G: Last name ← **Search field**
   - H: Title.1
   - I: Primary email
   - J: General email
   - K: Secretary
   - L: Participation (Oui/Non)
   - M: Comments
   - N: solved?
   - O: +1

The app will automatically create columns P (Checked-in), Q (Heure d'arrivée), R (Opérateur) on first run.

### 3. Environment Configuration

Copy `.env.example` to `.env` and fill in:

```bash
cp .env.example .env
```

Edit `.env`:

```env
GOOGLE_SHEET_ID=YOUR_SHEET_ID (from URL: docs.google.com/spreadsheets/d/[THIS_ID]/...)
GOOGLE_SERVICE_ACCOUNT_JSON={"type":"service_account",...} (entire JSON as one line)
OPERATOR_PIN=1234
ADMIN_PASSWORD=admin123
EVENT_NAME=Soirée
```

### 4. Local Development

```bash
npm install
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

### 5. Deployment to Vercel

```bash
npm run build
vercel deploy --prod
```

Or:

1. Push code to GitHub
2. Import project in Vercel dashboard
3. Add environment variables in Vercel settings
4. Deploy automatically on push

## Usage

### Operator View

- URL: `https://your-app.vercel.app/`
- Enter 4-digit PIN when prompted
- Search guest by last name
- Tap to view details and confirm check-in
- Real-time sync with other operators

**Features:**
- Fuzzy search with fuse.js
- Live indicator (● Live) when polling active
- Full-screen green flash on success
- Guest status badges: ⬜ Available, ✅ Checked-in, 🟠 Declined
- Responsive numpad on all devices

### Admin Dashboard

- URL: `https://your-app.vercel.app/admin`
- Enter admin password when prompted
- View real-time stats and check-in progress
- Filter: Tous / Enregistrés / En attente / Déclinés
- Search by name or organisation
- Reset individual check-ins
- Export CSV report

**Features:**
- Real-time stats: Total, Checked-in, Pending, +1 Guests
- Progress bar with percentage
- Mobile-friendly card view, desktop table
- Auto-refresh every 5 seconds
- One-click CSV export

## API Endpoints

### Operator Endpoints

- `GET /api/config` — Get event name
- `POST /api/auth/verify-pin` — Verify 4-digit PIN
- `GET /api/guests/search?q=LASTNAME` — Search guests
- `POST /api/guests/checkin` — Record check-in

### Admin Endpoints (require password in Authorization header)

- `POST /api/auth/verify-admin` — Verify admin password
- `GET /api/admin/guests` — Fetch all guests
- `POST /api/admin/reset` — Reset check-in for guest
- `GET /api/admin/export` — Export CSV
- `POST /api/admin/refresh` — Refresh data (no-op, serverless is always live)

## Project Structure

```
/
├── api/
│   ├── config.js
│   ├── auth/
│   │   ├── verify-pin.js
│   │   └── verify-admin.js
│   ├── guests/
│   │   ├── search.js
│   │   └── checkin.js
│   ├── admin/
│   │   ├── guests.js
│   │   ├── reset.js
│   │   ├── export.js
│   │   └── refresh.js
│   └── dev-server.js
├── lib/
│   ├── sheets.js (Google Sheets API wrapper)
│   └── auth.js (authentication helpers)
├── frontend/
│   ├── src/
│   │   ├── App.jsx (routing + PIN/password entry)
│   │   ├── pages/
│   │   │   ├── CheckIn.jsx
│   │   │   └── Admin.jsx
│   │   ├── components/
│   │   │   ├── GuestCard.jsx
│   │   │   ├── CheckInModal.jsx
│   │   │   ├── AdminTable.jsx
│   │   │   └── FlashFeedback.jsx
│   │   └── index.css
│   └── index.html
├── .env.example
├── vercel.json
├── package.json
└── README.md
```

## Race Condition Handling

The app checks the live sheet value immediately before writing a check-in. If another operator checks in the same guest simultaneously:
- First writer wins
- Second writer gets a 409 Conflict response
- UI shows red flash: "Déjà enregistré par un autre opérateur"

## Real-time Sync

All operators automatically receive updates via polling:
- Operator view: polls every 3 seconds when a search is active
- Admin view: polls every 5 seconds
- No WebSocket needed (Vercel serverless constraint)

## Styling

- **Operator theme**: Dark (#0f0f0f), accent green (#22c55e), warning orange
- **Admin theme**: Light (#f9fafb), blue accents
- **Responsive**: Mobile-first, works 320px → ∞
- **Animations**: shake (wrong PIN), pulse (live indicator), flash (success/error)

## Notes

- The Google Service Account JSON must be stringified as a single-line env var
- Columns P, Q, R are created automatically on first app launch if not present
- Last 2 digits of operator PIN stored in sheet for anonymity
- Admin password checked against env var (no database needed)
- All timestamps are HH:MM format
- CSV export includes all guests with their check-in status

## Troubleshooting

**"Erreur serveur" on search:**
- Check GOOGLE_SERVICE_ACCOUNT_JSON is valid JSON and properly stringified
- Verify Google Sheet is shared with service account email
- Check sheet ID is correct

**PIN always wrong:**
- Verify OPERATOR_PIN in .env matches what you're typing
- PIN must be exactly 4 digits

**Admin password not working:**
- Verify ADMIN_PASSWORD in .env
- Password is case-sensitive

**Sheet columns empty after check-in:**
- Ensure service account has Editor role on sheet
- Check GOOGLE_SHEET_ID is correct
- Try re-sharing the sheet with service account email

## License

Proprietary — Event Check-in System
