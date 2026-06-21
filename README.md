# MJW Life Radar

Personal command centre — capture, prioritise, act.

Dark premium dashboard built with Next.js 14, Supabase, and Tailwind CSS.

---

## Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Supabase** — Auth, Postgres, Storage
- **Vercel** — deployment

---

## Setup (30 minutes)

### 1. Clone and install

```bash
git clone <your-repo>
cd mjw-life-radar
npm install
```

### 2. Create Supabase project

1. Go to [supabase.com](https://supabase.com) → New project
2. Note your **Project URL** and **anon key** (Settings → API)

### 3. Run the database schema

1. Open Supabase → SQL Editor
2. Paste the contents of `supabase/schema.sql`
3. Click **Run**

### 4. Configure Auth

1. Supabase → Authentication → Providers → Email
2. Enable **Magic Link** (disable password if you want)
3. Set Site URL: `http://localhost:3000` (dev) or your Vercel URL (prod)
4. Add redirect URL: `http://localhost:3000/auth/callback`

### 5. Environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

### 6. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
# NEXT_PUBLIC_SUPABASE_URL
# NEXT_PUBLIC_SUPABASE_ANON_KEY
```

After deploying:
1. Copy your Vercel URL (e.g. `https://mjw-life-radar.vercel.app`)
2. In Supabase → Auth → URL Configuration:
   - Site URL: your Vercel URL
   - Add redirect: `https://your-app.vercel.app/auth/callback`

---

## Features

| Module | What it does |
|--------|-------------|
| **Dashboard** | Summary cards — urgent items, money at risk, waiting |
| **Capture** | Universal fast-entry form |
| **Radar Board** | Kanban with drag-to-status |
| **Money Watch** | Track open commitments and exposure |
| **Document Vault** | Private file storage with signed URLs |
| **Follow-Ups** | Track who owes you a response |
| **Weekend Mode** | Gamified focus view with scoring |
| **Settings** | Account and security info |

---

## Auth

Magic link only. No passwords. Enter email → click link → done.

---

## Security

- Row Level Security on all tables (users see only their own data)
- Private Supabase Storage bucket (documents never publicly accessible)
- Signed URLs for document access (expire after 60 seconds)
