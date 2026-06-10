# PillPilot

Photograph a prescription → get a plain-language, history-aware explanation with
safety flags. Built for an elderly user anxious about medical institutions.

See `Plans.md` (vision + scope), `Agents.md` (build conventions), and `demo.md`
(seed data + demo script).

## Stack

Next.js 14 (App Router, TS) · Tailwind · Prisma + Supabase Postgres · OpenAI
(`gpt-5.5` reasoning + vision) · Zod · deploy on Vercel.

## Setup

1. **Install**
   ```cmd
   npm install
   ```

2. **Environment** — copy `.env.example` to `.env` and fill in:
   - `OPENAI_API_KEY` — your OpenAI key.
   - `DATABASE_URL` / `DIRECT_URL` — from your Supabase project
     (Settings → Database → Connection string). Use the pooled URL (port 6543)
     for `DATABASE_URL` and the direct URL (port 5432) for `DIRECT_URL`.
   - Optional: `OPENAI_MODEL` to override the default `gpt-5.5` (e.g. `gpt-4o`)
     if `gpt-5.5` isn't enabled on your account.

3. **Create the schema + seed the demo user**
   ```cmd
   npm run db:push
   npm run db:seed
   ```

4. **Run**
   ```cmd
   npm run dev
   ```
   Open http://localhost:3000 on your phone (same network) or use a tunnel for the
   camera demo.

## Flow

`/` home (demo profile + meds) → `/capture` photograph prescription →
`/api/extract` (vision → structured items) → `/prescription/[id]` →
"Explain" → `/api/explain` (history-aware reasoning + conflict flags).

## Image handling (hackathon simplification)

Instead of a Supabase Storage bucket, the captured photo is sent to `/api/extract`
as a base64 data URL and stored on the prescription row. One less thing to set up
for the demo. Swap to Storage later if you need real persistence/scale.

## Deploy (Vercel)

1. Push to GitHub, import into Vercel.
2. Add the same env vars in the Vercel project settings.
3. Run `npm run db:push` + `npm run db:seed` against the Supabase DB once.

## Offline fallback

`demo/sample-extraction.json` mirrors the suggested demo prescription from
`demo.md`, so you can demo the Explain step even if the camera or vision call
fails on stage.
