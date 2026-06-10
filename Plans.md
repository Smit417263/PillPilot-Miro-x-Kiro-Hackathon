# PillPilot — Project Plan

## The Why

This project started with a phone call. My grandfather, like many people of his
generation, is uneasy with modern medical institutions. After a doctor's visit he
would call me late at night, prescription in hand, and ask:

- *"What did the doctor actually diagnose me with?"*
- *"What do these new medications do, and why was I given them for this diagnosis?"*
- *"Do these clash with anything I'm already taking, or with my past conditions?"*

PillPilot is an AI assistant that does exactly what I did on those calls — but
instantly, patiently, and any time of night. It turns a photo of a prescription
into a plain-language explanation, grounded in the person's own medical history,
and flags potential conflicts before they become problems.

> **Social message:** Healthcare anxiety is real, especially for the elderly and
> for people with low medical literacy. PillPilot lowers the barrier between a
> confusing prescription and genuine understanding — without replacing the doctor.

## What We're Building (Hackathon Scope)

A lean, mobile-first web app with one core loop:

1. **Pre-loaded profile** — the user's medical history already exists in the DB
   (past + ongoing medications, past + current conditions, status effects, allergies).
2. **Capture** — user photographs a paper prescription.
3. **Extract** — OpenAI vision reads the image and produces a structured record.
4. **Explain** — one button: the AI explains the prescription in plain language,
   pulls in the user's history, and surfaces a heads-up about interactions,
   contraindications, and duplications.

That's the demo. Everything else is a nice-to-have.

### In Scope (build these)
- Single pre-seeded demo user (no auth/signup — see Demo doc).
- Camera / file upload of a prescription image.
- Vision extraction → structured prescription record saved to DB.
- "Explain this prescription" action → contextual, history-aware explanation + safety flags.
- A simple home view listing the user's medications and captured prescriptions.

### Explicitly Out of Scope (skip for the hackathon)
- Real authentication, multi-user accounts, account recovery.
- ICD-10 lookups against a real coding service (we let the model infer/label).
- Provider PDF export, insurance portal import, push notifications.
- Adherence tracking, reminders, timeline visualizations.
- HIPAA/regulatory compliance work (this is a prototype — see Safety below).

## Design Source: Miro Board ("Medical context")

The visual design, screen flow, and design system live on the Miro board and are
the source of truth for UI. We use the **Miro MCP server** to pull design cues
directly into the build instead of eyeballing screenshots:

- `context_explore` / `context_get` — read the board overview and screen flow.
- `prototype_read` — pull the HTML markup of individual prototype screens to mirror
  layout, spacing, and components in our React build.
- The board defines the **design system** we follow:
  - Primary action color: **teal/green `#2a9d8f`**
  - Warnings: **yellow `#e9a820`**, **red `#e76f51`** (use red for hard contraindications)
  - Safety-first tone, progressive disclosure, plain-language framing.

**Screen flow from the board (we implement a trimmed version):**
Welcome → (skip heavy onboarding) → Home dashboard → Prescription scan →
AI analysis/explanation → back to Home. The full board flow also covers onboarding
walkthrough, health profile editing, and treatment tracking — those are reference
only for the hackathon.

## Tech Stack (chosen for speed of prototype + deploy)

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | **Next.js 14 (App Router) + TypeScript** | One codebase for UI + API routes, deploys to Vercel in minutes |
| Styling | **Tailwind CSS** | Fast to match the teal design system; mobile-first utilities |
| Database | **Supabase (hosted Postgres)** | Managed, free tier, seed via SQL; pairs with Vercel cleanly |
| ORM | **Prisma** | Typed schema + easy seeding of the demo user |
| Image storage | **Supabase Storage** | Store the uploaded prescription photo; get a URL for the model |
| AI — reasoning | **OpenAI `gpt-5.5`** | Prescription explanation + history-aware conflict analysis |
| AI — vision/OCR | **OpenAI multimodal vision** (same model, image input) | Extract structured data from the prescription photo in one call |
| Validation | **Zod** | Validate the model's JSON extraction before it hits the DB |
| Deploy | **Vercel** | Zero-config Next.js hosting, instant preview URLs |

> Note on the AI: OpenAI's vision is delivered through its multimodal chat models
> (image input + text), not a separate CV endpoint. We send the prescription image
> to the model with a strict JSON schema and get structured fields back. The same
> family of models (`gpt-5.5`) handles the reasoning step. If `gpt-5.5` isn't yet
> available on the account at build time, fall back to the latest available
> multimodal reasoning model and change one constant in `lib/openai.ts`.

### Why not React Native / a native app?
For a hackathon demo, a responsive web app is faster: no build toolchain, no app
store, and the camera is available via the browser
(`<input type="file" accept="image/*" capture="environment">`). It runs on the
demo phone instantly via the Vercel URL.

## Data Model (lean)

```
User
  id, name, dob, notes

Medication              (status: "ongoing" | "past")
  id, userId, name, dosage, startedOn, endedOn?, reason, status

Condition               (status: "current" | "past")
  id, userId, name, diagnosedOn?, status

StatusEffect            (e.g. pregnancy, recent surgery, PTSD) status: "current" | "past"
  id, userId, label, status

Allergy
  id, userId, substance, reaction

Prescription            (created from a photo)
  id, userId, imageUrl, capturedAt, rawExtractedJson, diagnosisText?

PrescriptionItem        (one row per drug on the script)
  id, prescriptionId, drugName, dosage, frequency, durationDays?, confidence

Explanation             (cached AI output for a prescription)
  id, prescriptionId, summary, perDrugExplanation, conflicts(json), createdAt
```

## Core Flow (implementation order)

1. **Seed the DB** with the demo grandfather profile (see Demo doc).
2. **Home screen** — show the demo user, their ongoing meds + conditions, list of prescriptions.
3. **Capture** — upload/take a photo → store in Supabase Storage → create `Prescription`.
4. **Extract** — `POST /api/extract` sends the image to OpenAI vision, returns structured
   `PrescriptionItem[]` + a best-guess diagnosis; validate with Zod; save.
5. **Explain** — `POST /api/explain` loads the prescription + the full user profile,
   prompts `gpt-5.5` to explain each drug *in the context of the diagnosis and history*,
   and return a structured conflicts list (interaction / contraindication / duplication /
   allergy), each with a severity → render with the teal/yellow/red system.
6. **Render** — explanation screen with plain-language summary, per-drug cards, and a
   prominent "Discuss with your provider" safety banner.

## Two API Endpoints (that's it)

- `POST /api/extract` → `{ imageUrl }` → `{ items: [...], diagnosis }`
- `POST /api/explain` → `{ prescriptionId }` → `{ summary, drugs: [...], conflicts: [...] }`

## Safety & Positioning (non-negotiable, even for a demo)

- Every AI output carries: **"This is an explanation, not medical advice. Always
  confirm with your doctor or pharmacist."**
- Hard contraindications and allergy conflicts render in **red** and are never hidden.
- The model is instructed to express uncertainty and to recommend professional
  follow-up rather than fabricate confidence.
- This is a prototype: no real patient data, demo profile only, not for clinical use.

## Demo Script (90 seconds)

1. Open PillPilot on the phone → home screen shows grandfather's profile + meds.
2. "He just got back from the doctor with this prescription." → tap capture, take photo.
3. Extraction fills in the new drug(s) automatically.
4. Tap **Explain** → AI explains the diagnosis + what each drug does, then flags a
   conflict with one of his existing medications (in red). 
5. Land the message: this is the late-night phone call, automated and patient.

## Build Checklist

- [ ] Next.js + Tailwind + Prisma + Supabase scaffold
- [ ] Prisma schema + seed (demo user)
- [ ] OpenAI client (`lib/openai.ts`) with model constant
- [ ] `/api/extract` (vision → JSON, Zod-validated)
- [ ] `/api/explain` (history-aware reasoning → conflicts)
- [ ] Home screen (profile + meds + prescription list)
- [ ] Capture screen (camera/upload → storage)
- [ ] Explanation screen (teal/yellow/red, safety banner)
- [ ] Deploy to Vercel + set env vars
