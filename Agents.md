# AGENTS.md — PillPilot

Guidance for AI coding agents working in this repo. Read `Plans.md` for the full
product vision and `demo.md` for the seed data before writing code.

## Project Snapshot

PillPilot is a hackathon prototype: a mobile-first web app that turns a photo of a
prescription into a plain-language, history-aware explanation with safety flags.
The target user is an elderly person (the founder's grandfather) anxious about
medical institutions. **Keep it lean — ship the core loop, skip everything else.**

Core loop: pre-seeded profile → photograph prescription → OpenAI vision extraction
→ "Explain" button → history-aware reasoning + conflict flags.

## Tech Stack (do not introduce alternatives without asking)

- **Next.js 14 (App Router) + TypeScript**
- **Tailwind CSS** for styling
- **Prisma** ORM over **Supabase Postgres**
- **Supabase Storage** for prescription images
- **OpenAI** SDK — `gpt-5.5` for reasoning, OpenAI multimodal vision for extraction
- **Zod** for validating model output
- Deploy on **Vercel**

## Project Conventions

- TypeScript strict mode. No `any` unless unavoidable; prefer Zod-inferred types.
- API routes live in `app/api/*/route.ts`. Two endpoints only: `extract`, `explain`.
- All OpenAI access goes through `lib/openai.ts`. The model name is a single
  exported constant (`REASONING_MODEL`) so it can be swapped in one place.
- Validate every external/model input with Zod before using or persisting it.
- Components are mobile-first. Match the design system colors exactly.
- Keep server-only code (DB, OpenAI keys) out of client components.

## Design System (from the Miro board)

- Primary action / brand: `#2a9d8f` (teal/green)
- Soft warning: `#e9a820` (yellow)
- Hard warning / contraindication / allergy: `#e76f51` (red)
- Tone: warm, plain-language, reassuring. Progressive disclosure — summary first,
  details on tap.

### Using the Miro MCP server for design

The "Medical context" board is the design source of truth. When building or
refining UI, pull cues from it instead of guessing:

- `context_explore` — list frames/screens and the flow.
- `context_get` — board overview and the linear screen journey.
- `prototype_read` (with `include_html=true` for a specific screen) — get the
  HTML/layout of a screen to mirror in React/Tailwind.

Board URL: `https://miro.com/app/board/uXjVHH15Los=/`

When asked to "match the board" or "follow the design," read the relevant screen
via MCP first, then implement.

## AI Behavior Rules (critical)

The reasoning prompt MUST:
- Explain the diagnosis and each drug in plain language a non-expert can follow.
- Use the full user profile (ongoing + past meds, conditions, status effects, allergies).
- Return conflicts as structured data with a `type`
  (`interaction` | `contraindication` | `duplication` | `allergy`) and a
  `severity` (`info` | `warning` | `danger`).
- Express uncertainty honestly; never fabricate confidence.
- Always include a "not medical advice — confirm with your doctor/pharmacist" disclaimer.

The extraction prompt MUST:
- Return strict JSON matching the Zod schema (drug name, dosage, frequency, duration,
  per-field confidence, best-guess diagnosis text).
- Mark low-confidence fields rather than inventing values.

## Data Model

See `Plans.md` → Data Model. Prisma schema in `prisma/schema.prisma`, seed in
`prisma/seed.ts` using the profile in `demo.md`.

## Environment Variables

```
OPENAI_API_KEY=
DATABASE_URL=                # Supabase Postgres connection string (pooled)
DIRECT_URL=                  # Supabase direct connection (for Prisma migrations)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=   # server-side storage uploads
```

Never commit secrets. Use `.env.local`; provide `.env.example` with empty values.

## Commands (Windows / cmd)

```
npm install
npx prisma migrate dev          # create/apply schema
npx prisma db seed              # load the demo grandfather profile
npm run dev                     # local dev (run manually, do not background in agent)
npm run build                   # verify before deploy
```

> Agents: do not start `npm run dev` as a blocking command. Suggest the user run it.

## Guardrails for Agents

- Stay within the hackathon scope in `Plans.md`. Don't build auth, reminders,
  PDF export, or timeline features unless explicitly asked.
- Don't swap the stack or add heavy dependencies without confirming.
- Keep the safety disclaimer in every AI-facing surface.
- This is a prototype with synthetic demo data only — never wire in real patient data.
- After code changes, run `npm run build` to verify before declaring done.
