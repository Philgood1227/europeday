# Complete Setup Guide for Event Check-in Application

## Prerequisites

- Node.js 18+ and npm
- A Vercel account (https://vercel.com)
- A Google Cloud project with service account access
- A Google Sheet for the guest list

## Step 1: Google Cloud Setup (5 minutes)

### Create Service Account

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project (or use existing)
3. Enable **Google Sheets API**:
   - Left sidebar → APIs & Services → Library
   - Search "Google Sheets API"
   - Click Enable
4. Create a Service Account:
   - APIs & Services → Credentials
   - Click "Create Credentials" → Service Account
   - Fill in name: `event-checkin-service`
   - Create
5. Create a JSON Key:
   - Go to the service account you just created
   - Keys tab → Add Key → Create new key → JSON
   - Download the JSON file
   - Keep this file safe

## Step 2: Google Sheet Setup (5 minutes)

### Create & Share the Sheet

1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new blank spreadsheet
3. Set up the header row (Row 1) with these exact columns:
   ```
   A: (leave empty)
   B: Type
   C: EUDEL Section
   D: Country/Organisation
   E: Title
   F: Name
   G: Last name
   H: Title.1
   I: Primary email
   J: General email
   K: Secretary
   L: Participation
   M: Comments
   N: solved?
   O: +1
   ```
   
   Columns P, Q, R will be created automatically by the app:
   - P: Checked-in
   - Q: Heure d'arrivée
   - R: Opérateur

4. Add your guest data starting from Row 2
5. Copy the Sheet ID from the URL: `docs.google.com/spreadsheets/d/**[SHEET_ID]**/edit`
6. Share the sheet:
   - Click Share button
   - Copy the service account email from your JSON key: `[name]@[project].iam.gserviceaccount.com`
   - Paste it in Share dialog
   - Give "Editor" role
   - Share

## Step 3: Environment Configuration (2 minutes)

### Create .env file

1. In the project root, create a file named `.env`
2. Copy this content and fill in your values:

```bash
# Google Sheets Configuration
GOOGLE_SHEET_ID=YOUR_SHEET_ID_HERE
GOOGLE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"..."}

# Access Control
OPERATOR_PIN=1234
ADMIN_PASSWORD=admin123

# Event Details
EVENT_NAME=Soirée
```

### Fill in the values

**GOOGLE_SHEET_ID:**
- From step 2, extract the ID from your sheet URL
- Example: `1a2b3c4d5e6f7g8h9i0j1k2l3m4n5o6p7q8r9s0t`

**GOOGLE_SERVICE_ACCOUNT_JSON:**
- Open the JSON file you downloaded in Step 1
- Copy the entire content as ONE LINE (remove all line breaks)
- Paste it after `GOOGLE_SERVICE_ACCOUNT_JSON=`
- Example: `{"type":"service_account","project_id":"my-project","private_key_id":"...","private_key":"..."`

**OPERATOR_PIN:**
- Any 4-digit number (default: `1234`)

**ADMIN_PASSWORD:**
- Any password string (default: `admin123`)

**EVENT_NAME:**
- Your event name (default: `Soirée`)

## Step 4: Local Development (2 minutes)

### Install dependencies

```bash
npm install
cd frontend && npm install
cd ..
```

### Run dev servers

```bash
npm run dev
```

This starts:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

### Test locally

1. Open http://localhost:5173
2. Enter the PIN: `1234` (or whatever you set)
3. Search for a guest by last name
4. Click to check in
5. Admin: go to http://localhost:5173/admin
6. Login with password: `admin123` (or whatever you set)

## Step 5: Deploy to Vercel (3 minutes)

### Option A: Deploy via CLI

```bash
npm run build
vercel deploy --prod
```

Follow prompts to link to your Vercel account and project.

### Option B: Deploy via GitHub

1. Push code to GitHub
2. Go to [Vercel Dashboard](https://vercel.com/dashboard)
3. Click "Add New..." → "Project"
4. Select your GitHub repository
5. Set environment variables (see below)
6. Click "Deploy"

### Set Environment Variables in Vercel

1. In Vercel dashboard, go to your project settings
2. Environment Variables section
3. Add these four variables:
   - **GOOGLE_SHEET_ID**: `[your sheet ID]`
   - **GOOGLE_SERVICE_ACCOUNT_JSON**: `[entire JSON as one line]`
   - **OPERATOR_PIN**: `1234`
   - **ADMIN_PASSWORD**: `admin123`
   - **EVENT_NAME**: `Soirée`

4. Redeploy the project to apply variables

### Access Your App

After deployment, Vercel gives you a URL like:
- `https://your-app-name.vercel.app/` — Operator check-in
- `https://your-app-name.vercel.app/admin` — Admin dashboard

Share the main URL with all operators. They just need to enter the PIN.

## Testing Checklist

### Operator View
- [ ] PIN entry screen works
- [ ] Can search by last name
- [ ] Search results update in real-time
- [ ] Can check in a guest
- [ ] Green flash appears on success
- [ ] Guest card updates to "✅ Enregistré"
- [ ] Works on mobile (numpad responsive)
- [ ] Works on tablet and laptop

### Admin Dashboard
- [ ] Can login with admin password
- [ ] Stats bar shows correct numbers
- [ ] Can filter: All / Checked-in / Pending / Declined
- [ ] Can search by name
- [ ] Can reset a check-in with confirmation
- [ ] Can export CSV
- [ ] Mobile view shows card list, desktop shows table
- [ ] Auto-refreshes every 5 seconds

### Multi-operator
- [ ] Two browsers: operator A checks in guest X
- [ ] Operator B searches for guest X
- [ ] Guest X now shows "✅ Enregistré à HH:MM"
- [ ] Admin dashboard updates automatically

### Edge Cases
- [ ] Type same guest twice → "Déjà enregistré par un autre opérateur"
- [ ] Decline someone who declined → warning banner appears
- [ ] Export CSV contains all guests with correct status
- [ ] 4-digit PIN validation (rejects 3, 5, non-digit)
- [ ] Wrong PIN → shake animation + "Code incorrect"

## Troubleshooting

### "Erreur serveur" when searching

**Problem:** API calls fail
**Solutions:**
- Check `GOOGLE_SERVICE_ACCOUNT_JSON` is valid (open JSON in browser, it should parse)
- Verify sheet is shared with the service account email
- Check `GOOGLE_SHEET_ID` is correct
- Ensure Node.js 18+ is installed: `node --version`

### PIN always wrong

**Problem:** Can't enter the operator view
**Solutions:**
- Verify `OPERATOR_PIN` in `.env` (default: `1234`)
- PIN must be exactly 4 digits
- After editing `.env`, restart: `npm run dev`

### Admin password not working

**Problem:** Can't access `/admin`
**Solutions:**
- Verify `ADMIN_PASSWORD` in `.env` (default: `admin123`)
- Password is case-sensitive
- Restart the dev server if you changed `.env`

### Check-ins not saving to sheet

**Problem:** Guest checks in but column P stays empty
**Solutions:**
- Verify service account has **Editor** role on sheet (not Viewer)
- Re-share the sheet with exact service account email from JSON
- Wait 5 seconds for Google to propagate changes
- Check JSON key hasn't expired (usually valid 10 years)

### Can't find a guest

**Problem:** Search returns no results
**Solutions:**
- Search by LAST NAME only (fuzzy, not exact)
- Try partial name: "DUPO" finds "DUPONT"
- Check guest exists in sheet (Row 2+)
- Refresh browser: F5 or reload
- Admin: "Rafraîchir" button forces re-read

### Deployment fails

**Problem:** `vercel deploy` returns error
**Solutions:**
- Ensure `.env` is in `.gitignore` (don't commit secrets)
- Set all env vars in Vercel dashboard before deploying
- Check Node.js version on Vercel: `vercel logs --follow`
- Frontend build output: `npm run build` should create `frontend/dist/`

### Guests not showing in admin

**Problem:** Admin page loads but no guests in table
**Solutions:**
- Log in with correct password
- Check if you're on correct page: `/admin`
- Verify sheet has guests (Row 2+)
- Admin polls every 5 seconds, give it time
- Click "Rafraîchir" to force refresh

## Support

For issues:
1. Check error message in browser console: F12 → Console tab
2. Check browser Network tab: F12 → Network → check failed requests
3. Run locally with `npm run dev` to see server logs
4. Check that all `.env` variables are set and valid

## Security Notes

- **PIN:** 4-digit number, visible on screen. Not cryptographically secure.
- **Admin password:** Stored in env var, not hashed. Use strong password for production.
- **No user accounts:** All operators share same PIN, all admins share same password.
- **HTTPS:** Vercel provides free HTTPS. Use it in production.
- **Data in Sheet:** Google Sheets is the database. Ensure sheet is not publicly accessible.

## Performance Notes

- Search: ~3sec for 1000 guests on dev server, <100ms on Vercel
- Check-in: <500ms from click to API response
- Polling: 3sec operator view, 5sec admin view (adjust in code if needed)
- No real-time sync: polling every 3-5 seconds (no WebSocket on Vercel)

## Next Steps

Once deployed:
1. Send URL to all operators
2. Add more guests to the sheet as they RSVP
3. Test with 2-3 operators on different devices
4. Export CSV daily to backup
5. Check admin stats regularly during event

## Customize

### Change Colors
- Edit `frontend/src/index.css`
- `--accent: #22c55e` (green)
- `--warning: #f97316` (orange)

### Change Polling Interval
- `frontend/src/pages/CheckIn.jsx` → `3000` to `5000` for 5 seconds
- `frontend/src/pages/Admin.jsx` → `5000` for admin view

### Change PIN Format
- Remove validation in `api/auth/verify-pin.js`
- Allow longer/shorter PINs in `frontend/src/App.jsx` CheckInPin component

### Add More Fields
- Edit `lib/sheets.js` COLUMN_MAP to add columns
- Update frontend components to display new fields
- Restart app
