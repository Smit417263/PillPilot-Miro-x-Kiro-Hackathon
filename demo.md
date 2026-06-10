# demo.md — Demo User & Seed Data

This is the **synthetic** profile used to seed the database (`prisma/seed.ts`).
No real patient data. It's intentionally designed so that a realistic new
prescription will trigger several types of conflict during the demo.

## Heads-up: how to make the demo land

The whole "wow" moment depends on the pre-seeded history clashing with the
scanned prescription. Build the profile so the demo prescription hits **at least
one of each conflict type**:

- **interaction** — two drugs that shouldn't be combined
- **contraindication** — a drug unsafe given a condition/status effect
- **duplication** — a newly prescribed drug that overlaps an existing one
- **allergy** — a prescribed drug the user is allergic to

Below, the profile is tuned so the suggested demo prescription (warfarin +
ibuprofen for a new diagnosis) lights up all four. Use real, well-known
interactions so the AI reasons correctly and the audience trusts it.

---

## Demo User

| Field | Value |
|-------|-------|
| Name | Harold Menezes |
| DOB | 1948-03-12 (age 78) |
| Notes | Lives alone, anxious about hospitals, low medical literacy. Prefers things explained simply. |

## Ongoing Medications

| Drug | Dosage | Frequency | Reason | Started |
|------|--------|-----------|--------|---------|
| Metformin | 500 mg | twice daily | Type 2 diabetes | 2016-05 |
| Lisinopril | 10 mg | once daily | Hypertension | 2018-01 |
| Atorvastatin | 20 mg | once at night | High cholesterol | 2019-09 |
| Aspirin (low-dose) | 81 mg | once daily | Cardiac prevention | 2020-02 |
| Sertraline | 50 mg | once daily | Depression / anxiety | 2021-06 |

## Past Medications

| Drug | Dosage | Reason | Ended |
|------|--------|--------|-------|
| Amoxicillin | 500 mg | Chest infection (short course) | 2023-11 |
| Tramadol | 50 mg | Post-surgery pain | 2022-08 |

## Current Conditions

- Type 2 diabetes (diagnosed 2016)
- Hypertension (diagnosed 2018)
- High cholesterol (diagnosed 2019)
- Chronic kidney disease, stage 3 (diagnosed 2022)
- Depression / generalized anxiety (diagnosed 2021)

## Past Conditions

- Gastric ulcer (2017, resolved) — relevant: raises NSAID bleeding risk
- Knee replacement surgery (2022)

## Current Status Effects

- Mild cognitive decline (forgets recent instructions)
- Reduced kidney function (affects drug clearance)

## Past Status Effects

- Post-surgical recovery (2022)

## Allergies

| Substance | Reaction |
|-----------|----------|
| Penicillin | Rash, swelling |
| Ibuprofen / NSAIDs | Stomach bleeding, severe upset |

---

## Suggested Demo Prescription (what to photograph)

Print or hand-write a simple prescription like this to scan on stage:

```
Dr. A. Fernandes — City Clinic
Patient: Harold Menezes

Diagnosis: Atrial fibrillation (new)

Rx:
  1. Warfarin 5 mg — once daily
  2. Ibuprofen 400 mg — three times daily as needed for joint pain
  3. Omeprazole 20 mg — once daily
```

### Expected conflicts the AI should surface

1. **Allergy (danger / red)** — Ibuprofen is an NSAID; Harold is allergic to NSAIDs.
2. **Interaction (danger / red)** — Warfarin + Aspirin (existing) + Ibuprofen =
   compounded bleeding risk.
3. **Contraindication (warning/danger)** — NSAID with stage 3 chronic kidney
   disease and a past gastric ulcer.
4. **Duplication / overlap (warning)** — Aspirin (existing antiplatelet) overlapping
   with new warfarin (anticoagulant) — flag for provider review.
5. **Info** — Omeprazole is appropriately protective for the stomach; explain why
   it's there.

This gives a rich, believable explanation screen with red, yellow, and info
states all visible — exactly the design system from the Miro board.

---

## Seeding Notes (for `prisma/seed.ts`)

- Create one `User` (Harold), then insert the medications, conditions, status
  effects, and allergies above.
- Do **not** seed any `Prescription` — the demo creates that live from the photo.
- If you want a safe fallback for offline demos, keep a sample extracted-JSON
  fixture in `demo/sample-extraction.json` matching the prescription above, so the
  Explain step can run even if the camera or vision call fails on stage.
