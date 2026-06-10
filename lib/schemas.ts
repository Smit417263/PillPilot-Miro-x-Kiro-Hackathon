import { z } from "zod";

/** ---- Extraction (vision -> structured prescription) ---- */

export const ExtractedItemSchema = z.object({
  drugName: z.string().min(1),
  dosage: z.string().nullable().optional(),
  frequency: z.string().nullable().optional(),
  durationDays: z.number().int().positive().nullable().optional(),
  confidence: z.number().min(0).max(1).nullable().optional(),
});

export const ExtractionSchema = z.object({
  diagnosisText: z.string().nullable().optional(),
  items: z.array(ExtractedItemSchema).default([]),
});

export type Extraction = z.infer<typeof ExtractionSchema>;
export type ExtractedItem = z.infer<typeof ExtractedItemSchema>;

/** ---- Explanation (history-aware reasoning) ---- */

export const ConflictSchema = z.object({
  type: z.enum(["interaction", "contraindication", "duplication", "allergy"]),
  severity: z.enum(["info", "warning", "danger"]),
  title: z.string(),
  detail: z.string(),
  involves: z.array(z.string()).default([]),
});

export const DrugExplanationSchema = z.object({
  drugName: z.string(),
  whatItIs: z.string(),
  whyPrescribed: z.string(),
});

export const ExplanationSchema = z.object({
  summary: z.string(),
  drugs: z.array(DrugExplanationSchema).default([]),
  conflicts: z.array(ConflictSchema).default([]),
});

export type Explanation = z.infer<typeof ExplanationSchema>;
export type Conflict = z.infer<typeof ConflictSchema>;
export type DrugExplanation = z.infer<typeof DrugExplanationSchema>;

export const DISCLAIMER =
  "This is a plain-language explanation, not medical advice. Always confirm with your doctor or pharmacist before making any changes.";
