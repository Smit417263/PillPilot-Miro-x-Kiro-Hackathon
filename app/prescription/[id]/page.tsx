import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ExplainClient from "./ExplainClient";
import type { Conflict, DrugExplanation } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export default async function PrescriptionPage({
  params,
}: {
  params: { id: string };
}) {
  const prescription = await prisma.prescription.findUnique({
    where: { id: params.id },
    include: { items: true, explanation: true },
  });

  if (!prescription) notFound();

  const existing = prescription.explanation
    ? {
        summary: prescription.explanation.summary,
        drugs: prescription.explanation.perDrugExplanation as DrugExplanation[],
        conflicts: prescription.explanation.conflicts as Conflict[],
      }
    : null;

  return (
    <main className="flex flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
        <Link href="/" className="text-slate-400">
          ←
        </Link>
        <h1 className="text-lg font-semibold">
          {prescription.diagnosisText ?? "Prescription"}
        </h1>
      </header>

      <div className="flex flex-1 flex-col gap-5 p-5">
        {/* Extracted items */}
        <section>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
            What the doctor prescribed
          </h2>
          <ul className="flex flex-col gap-2">
            {prescription.items.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3"
              >
                <div className="flex items-baseline justify-between">
                  <span className="font-medium">{item.drugName}</span>
                  <span className="text-sm text-slate-500">{item.dosage}</span>
                </div>
                <p className="text-xs text-slate-500">
                  {item.frequency}
                  {item.durationDays ? ` · ${item.durationDays} days` : ""}
                </p>
                {typeof item.confidence === "number" && item.confidence < 0.6 && (
                  <p className="mt-1 text-xs text-warn">
                    Low confidence — double-check this one.
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>

        <ExplainClient
          prescriptionId={prescription.id}
          initialExplanation={existing}
        />
      </div>
    </main>
  );
}
