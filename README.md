# Audio Transcriber

A full-stack Next.js app that lets an admin upload short audio files, transcribe them using Google's Gemini API, and view transcript history. Built with Better Auth, PostgreSQL, and Drizzle ORM.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Auth:** Better Auth (email + password)
- **Database:** PostgreSQL + Drizzle ORM
- **Transcription:** Google Gemini 2.0 Flash API (with AssemblyAI fallback)
- **Styling:** Tailwind CSS
- **Deployment:** Railway

## Prerequisites

- Node.js 18+
- PostgreSQL database (local or cloud)
- Google Gemini API key ([get one here](https://aistudio.google.com/apikey))

## Local Setup

### 1. Clone and install

```bash
git clone https://github.com/GURRALASAIHANEESH/audio-transcriber.git
cd audio-transcriber
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

```env
DATABASE_URL=postgresql://user:password@localhost:5432/audio_transcriber
GEMINI_API_KEY=your_gemini_api_key
ASSEMBLYAI_API_KEY=your_assemblyai_api_key
BETTER_AUTH_SECRET=any_random_string_at_least_32_chars
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
ADMIN_PASSWORD=admin123
```

### 3. Create the database

```bash
createdb audio_transcriber
```

Or use any PostgreSQL client to create a database.

### 4. Run migrations

```bash
npm run db:generate
npm run db:migrate
```

### 5. Seed the admin account

```bash
npm run db:seed
```

This creates a single admin account:
- **Email:** admin@transcriber.app
- **Password:** (value of `ADMIN_PASSWORD` env var, default: `admin123`)

### 6. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and log in.

## Railway Deployment

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```

### 2. Create Railway project

1. Go to [railway.app](https://railway.app) and create a new project
2. Add a **PostgreSQL** service (click "Add Service" → "Database" → "PostgreSQL")
3. Add a **GitHub repo** service (click "Add Service" → "GitHub Repo" → select your repo)

### 3. Configure environment variables

In the GitHub repo service settings, add these variables:

| Variable | Value |
|---|---|
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` (Railway reference) |
| `GEMINI_API_KEY` | Your Gemini API key |
| `ASSEMBLYAI_API_KEY` | Your AssemblyAI API key (optional fallback) |
| `BETTER_AUTH_SECRET` | A random 32+ character string |
| `BETTER_AUTH_URL` | Your Railway app URL (after first deploy) |
| `NEXT_PUBLIC_APP_URL` | Same as `BETTER_AUTH_URL` |
| `ADMIN_PASSWORD` | Your chosen admin password |

### 4. Configure build settings

In the service settings:
- **Build command:** `npm run db:generate && npm run db:migrate && npm run db:seed && npm run build`
- **Start command:** `npm start`

### 5. Deploy

Railway will auto-deploy on push. After the first deploy:
1. Go to service settings → Networking → Generate Domain
2. Copy the generated URL
3. Update `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` with the full URL (e.g., `https://your-app.up.railway.app`)
4. Redeploy

## Admin Credentials

| Field | Value |
|---|---|
| Email | admin@transcriber.app |
| Password | Value of `ADMIN_PASSWORD` (default: `admin123`) |

## Testing Steps

1. Open the deployed URL
2. You should be redirected to the login page
3. Log in with admin credentials
4. Upload a short audio file (MP3, WAV, WebM, OGG, M4A, AAC — under 10MB)
5. Wait for transcription to complete
6. Verify the transcript appears in the list below
7. Upload another file and verify it appears at the top
8. Refresh the page — transcripts should persist
9. Click "Log out" — you should be redirected to login
10. Try accessing `/dashboard` without logging in — should redirect to login

## Supported Audio Formats

MP3, WAV, WebM, OGG, M4A, AAC, MP4 audio — maximum 10MB file size.

## Project Structure

```
audio-transcriber/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/[...all]/route.ts   # Better Auth handler
│   │   │   ├── transcribe/route.ts       # Upload + transcription
│   │   │   └── transcripts/route.ts      # Fetch transcript history
│   │   ├── dashboard/page.tsx            # Main admin page
│   │   ├── login/page.tsx                # Login page
│   │   ├── layout.tsx
│   │   ├── page.tsx                      # Redirects to /login
│   │   └── globals.css
│   ├── components/
│   │   ├── login-form.tsx
│   │   ├── navbar.tsx
│   │   ├── transcript-list.tsx
│   │   └── upload-form.tsx
│   ├── lib/
│   │   ├── auth.ts                       # Better Auth server config
│   │   ├── auth-client.ts                # Better Auth client
│   │   ├── db.ts                         # Drizzle + PostgreSQL
│   │   ├── gemini.ts                     # Gemini transcription
│   │   └── schema.ts                     # DB schema
│   └── middleware.ts                     # Route protection
├── scripts/
│   └── seed.ts                           # Admin account setup
├── drizzle.config.ts
├── package.json
└── README.md
```