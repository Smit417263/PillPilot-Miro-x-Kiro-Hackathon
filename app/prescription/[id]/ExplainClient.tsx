"use client";

import { useState } from "react";
import { DISCLAIMER, type Conflict, type DrugExplanation } from "@/lib/schemas";

type ExplanationData = {
  summary: string;
  drugs: DrugExplanation[];
  conflicts: Conflict[];
};

const severityStyles: Record<
  Conflict["severity"],
  { box: string; badge: string; label: string }
> = {
  danger: {
    box: "border-danger bg-danger-light",
    badge: "bg-danger text-white",
    label: "Important",
  },
  warning: {
    box: "border-warn bg-warn-light",
    badge: "bg-warn text-white",
    label: "Heads-up",
  },
  info: {
    box: "border-brand bg-brand-light",
    badge: "bg-brand text-white",
    label: "Good to know",
  },
};

const typeLabels: Record<Conflict["type"], string> = {
  interaction: "Drug interaction",
  contraindication: "Contraindication",
  duplication: "Possible duplication",
  allergy: "Allergy",
};

function ConflictCard({ conflict }: { conflict: Conflict }) {
  const styles = severityStyles[conflict.severity];
  return (
    <div className={`rounded-xl border-l-4 px-4 py-3 ${styles.box}`}>
      <div className="mb-1 flex items-center gap-2">
        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${styles.badge}`}>
          {styles.label}
        </span>
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
          {typeLabels[conflict.type]}
        </span>
      </div>
      <p className="font-semibold text-slate-800">{conflict.title}</p>
      <p className="mt-1 text-sm text-slate-600">{conflict.detail}</p>
      {conflict.involves.length > 0 && (
        <p className="mt-2 text-xs text-slate-500">
          Involves: {conflict.involves.join(", ")}
        </p>
      )}
    </div>
  );
}

export default function ExplainClient({
  prescriptionId,
  initialExplanation,
}: {
  prescriptionId: string;
  initialExplanation: ExplanationData | null;
}) {
  const [explanation, setExplanation] = useState<ExplanationData | null>(
    initialExplanation
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runExplain() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prescriptionId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Explanation failed");
      setExplanation(data.explanation as ExplanationData);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (!explanation) {
    return (
      <section className="flex flex-col gap-3">
        <button
          onClick={runExplain}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-2xl bg-brand px-5 py-4 text-base font-semibold text-white shadow-sm transition active:scale-[0.99] disabled:opacity-60"
        >
          {loading ? (
            <>
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Thinking it through…
            </>
          ) : (
            <>💡 Explain this prescription</>
          )}
        </button>
        {error && (
          <p className="rounded-xl bg-danger-light px-4 py-3 text-sm text-danger">
            {error}
          </p>
        )}
      </section>
    );
  }

  // Sort conflicts: danger first, then warning, then info.
  const order = { danger: 0, warning: 1, info: 2 } as const;
  const conflicts = [...explanation.conflicts].sort(
    (a, b) => order[a.severity] - order[b.severity]
  );

  return (
    <div className="flex flex-col gap-5">
      {/* Summary */}
      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
          In plain language
        </h2>
        <p className="rounded-xl bg-brand-light px-4 py-3 text-sm leading-relaxed text-slate-700">
          {explanation.summary}
        </p>
      </section>

      {/* Safety flags */}
      {conflicts.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Things to be aware of
          </h2>
          <div className="flex flex-col gap-2">
            {conflicts.map((c, i) => (
              <ConflictCard key={i} conflict={c} />
            ))}
          </div>
        </section>
      )}

      {/* Per-drug */}
      {explanation.drugs.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
            About each medication
          </h2>
          <div className="flex flex-col gap-2">
            {explanation.drugs.map((d, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3"
              >
                <p className="font-semibold">{d.drugName}</p>
                <p className="mt-1 text-sm text-slate-600">{d.whatItIs}</p>
                <p className="mt-1 text-sm text-slate-600">
                  <span className="font-medium text-slate-700">Why: </span>
                  {d.whyPrescribed}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Disclaimer */}
      <p className="rounded-xl bg-slate-100 px-4 py-3 text-xs leading-relaxed text-slate-500">
        ⚕️ {DISCLAIMER}
      </p>

      <button
        onClick={runExplain}
        disabled={loading}
        className="text-sm font-medium text-brand disabled:opacity-60"
      >
        {loading ? "Refreshing…" : "Re-run explanation"}
      </button>
    </div>
  );
}
