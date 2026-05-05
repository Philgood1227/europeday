# Quick Start (5 minutes)

## 1. Get Google Service Account JSON

1. Go to Google Cloud Console
2. Create service account
3. Generate JSON key
4. Keep the JSON file

## 2. Share your Google Sheet

1. Create new Google Sheet
2. Add your guest list (columns B-O)
3. Share with service account email
4. Copy sheet ID from URL

## 3. Create .env

```bash
cp .env.example .env
```

Edit `.env`:
- `GOOGLE_SHEET_ID=` → your sheet ID
- `GOOGLE_SERVICE_ACCOUNT_JSON=` → entire JSON as one line
- `OPERATOR_PIN=1234`
- `ADMIN_PASSWORD=admin123`
- `EVENT_NAME=Your Event`

## 4. Run Locally

```bash
npm install
cd frontend && npm install
cd ..
npm run dev
```

Open http://localhost:5173
- PIN: `1234`
- Admin: `/admin` → password `admin123`

## 5. Deploy to Vercel

```bash
npm run build
vercel deploy --prod
```

Then add these env vars in Vercel dashboard:
- `GOOGLE_SHEET_ID`
- `GOOGLE_SERVICE_ACCOUNT_JSON`
- `OPERATOR_PIN`
- `ADMIN_PASSWORD`
- `EVENT_NAME`

Done! Share your Vercel URL with operators.

See **SETUP.md** for detailed instructions.
