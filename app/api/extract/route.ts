import { NextRequest, NextResponse } from "next/server";
import { getOpenAI, REASONING_MODEL } from "@/lib/openai";
import { prisma } from "@/lib/prisma";
import { ExtractionSchema } from "@/lib/schemas";

export const runtime = "nodejs";
export const maxDuration = 60;

const EXTRACT_SYSTEM_PROMPT = `You are a careful medical prescription reader.
Read the prescription image and extract a structured record.

Rules:
- Return STRICT JSON only, matching this shape:
  {
    "diagnosisText": string | null,   // the diagnosis written on the script, if any
    "items": [
      {
        "drugName": string,
        "dosage": string | null,       // e.g. "5 mg"
        "frequency": string | null,    // e.g. "once daily"
        "durationDays": number | null, // integer days if stated
        "confidence": number           // 0..1, how confident you are in this row
      }
    ]
  }
- Do NOT invent values. If a field is unreadable or absent, use null and lower the confidence.
- Mark low-confidence fields rather than guessing.
- Only include drugs that actually appear on the prescription.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, imageDataUrl } = body as {
      userId?: string;
      imageDataUrl?: string;
    };

    if (!userId || !imageDataUrl) {
      return NextResponse.json(
        { error: "userId and imageDataUrl are required" },
        { status: 400 }
      );
    }

    const completion = await getOpenAI().chat.completions.create({
      model: REASONING_MODEL,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: EXTRACT_SYSTEM_PROMPT },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Extract the prescription from this image as JSON.",
            },
            { type: "image_url", image_url: { url: imageDataUrl } },
          ],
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

    const result = ExtractionSchema.safeParse(parsedJson);
    if (!result.success) {
      return NextResponse.json(
        { error: "Extraction failed validation", issues: result.error.issues, raw: parsedJson },
        { status: 502 }
      );
    }

    const extraction = result.data;

    const prescription = await prisma.prescription.create({
      data: {
        userId,
        imageUrl: imageDataUrl,
        diagnosisText: extraction.diagnosisText ?? null,
        rawExtracted: parsedJson as object,
        items: {
          create: extraction.items.map((item) => ({
            drugName: item.drugName,
            dosage: item.dosage ?? null,
            frequency: item.frequency ?? null,
            durationDays: item.durationDays ?? null,
            confidence: item.confidence ?? null,
          })),
        },
      },
      include: { items: true },
    });

    return NextResponse.json({ prescription });
  } catch (err) {
    console.error("extract error", err);
    return NextResponse.json(
      { error: "Unexpected error during extraction" },
      { status: 500 }
    );
  }
}
