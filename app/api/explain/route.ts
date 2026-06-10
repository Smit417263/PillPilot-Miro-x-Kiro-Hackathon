import { NextRequest, NextResponse } from "next/server";
import { getOpenAI, REASONING_MODEL } from "@/lib/openai";
import { prisma } from "@/lib/prisma";
import { ExplanationSchema } from "@/lib/schemas";

export const runtime = "nodejs";
export const maxDuration = 60;

const EXPLAIN_SYSTEM_PROMPT = `You are PillPilot, a warm, patient assistant that explains
prescriptions to an elderly person with low medical literacy who is anxious about doctors.

You are given:
1. The patient's full medical profile (ongoing and past medications, current and past
   conditions, status effects, and allergies).
2. A newly prescribed prescription (diagnosis + drugs).

Your job:
- Explain the diagnosis and each drug in plain, reassuring language a non-expert can follow.
- Reason about the NEW prescription IN THE CONTEXT of the patient's history.
- Surface every meaningful conflict. For each conflict provide a type and severity:
  type: "interaction" | "contraindication" | "duplication" | "allergy"
  severity: "info" | "warning" | "danger"
  - allergy matches and dangerous interactions/contraindications => "danger"
  - overlaps worth a provider review => "warning"
  - helpful context => "info"
- Be honest about uncertainty. Never fabricate confidence. Recommend confirming with
  a doctor or pharmacist.

Return STRICT JSON only, matching:
{
  "summary": string,            // 2-4 sentence plain-language overview
  "drugs": [
    { "drugName": string, "whatItIs": string, "whyPrescribed": string }
  ],
  "conflicts": [
    {
      "type": "interaction" | "contraindication" | "duplication" | "allergy",
      "severity": "info" | "warning" | "danger",
      "title": string,          // short headline
      "detail": string,         // plain-language explanation
      "involves": string[]      // drug/condition names involved
    }
  ]
}`;

export async function POST(req: NextRequest) {
  try {
    const { prescriptionId } = (await req.json()) as { prescriptionId?: string };

    if (!prescriptionId) {
      return NextResponse.json(
        { error: "prescriptionId is required" },
        { status: 400 }
      );
    }

    const prescription = await prisma.prescription.findUnique({
      where: { id: prescriptionId },
      include: {
        items: true,
        user: {
          include: {
            medications: true,
            conditions: true,
            statusEffects: true,
            allergies: true,
          },
        },
      },
    });

    if (!prescription) {
      return NextResponse.json(
        { error: "Prescription not found" },
        { status: 404 }
      );
    }

    const { user } = prescription;

    const profile = {
      name: user.name,
      ongoingMedications: user.medications.filter((m) => m.status === "ongoing"),
      pastMedications: user.medications.filter((m) => m.status === "past"),
      currentConditions: user.conditions.filter((c) => c.status === "current"),
      pastConditions: user.conditions.filter((c) => c.status === "past"),
      currentStatusEffects: user.statusEffects.filter((s) => s.status === "current"),
      pastStatusEffects: user.statusEffects.filter((s) => s.status === "past"),
      allergies: user.allergies,
    };

    const newPrescription = {
      diagnosis: prescription.diagnosisText,
      drugs: prescription.items.map((i) => ({
        drugName: i.drugName,
        dosage: i.dosage,
        frequency: i.frequency,
        durationDays: i.durationDays,
      })),
    };

    const completion = await getOpenAI().chat.completions.create({
      model: REASONING_MODEL,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: EXPLAIN_SYSTEM_PROMPT },
        {
          role: "user",
          content: JSON.stringify({
            patientProfile: profile,
            newPrescription,
          }),
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(raw);
    } catch {
      return NextResponse.json(
        { error: "Model did not return valid JSON", raw },
        { status: 502 }
      );
    }

    const result = ExplanationSchema.safeParse(parsedJson);
    if (!result.success) {
      return NextResponse.json(
        { error: "Explanation failed validation", issues: result.error.issues, raw: parsedJson },
        { status: 502 }
      );
    }

    const explanation = result.data;

    const saved = await prisma.explanation.upsert({
      where: { prescriptionId },
      create: {
        prescriptionId,
        summary: explanation.summary,
        perDrugExplanation: explanation.drugs,
        conflicts: explanation.conflicts,
      },
      update: {
        summary: explanation.summary,
        perDrugExplanation: explanation.drugs,
        conflicts: explanation.conflicts,
      },
    });

    return NextResponse.json({ explanation, id: saved.id });
  } catch (err) {
    console.error("explain error", err);
    return NextResponse.json(
      { error: "Unexpected error during explanation" },
      { status: 500 }
    );
  }
}
