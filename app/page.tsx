import Link from "next/link";
import { getDemoUser } from "@/lib/data";

export const dynamic = "force-dynamic";

function age(dob: Date) {
  const diff = Date.now() - dob.getTime();
  return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
}

export default async function HomePage() {
  const user = await getDemoUser();

  if (!user) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <h1 className="text-xl font-semibold">No demo user found</h1>
        <p className="text-sm text-slate-500">
          Run <code className="rounded bg-slate-100 px-1">npm run db:seed</code> to
          load the demo profile.
        </p>
      </main>
    );
  }

  const ongoing = user.medications.filter((m) => m.status === "ongoing");
  const currentConditions = user.conditions.filter((c) => c.status === "current");

  return (
    <main className="flex flex-1 flex-col">
      {/* Header */}
      <header className="bg-brand px-5 py-6 text-white">
        <p className="text-sm/5 opacity-90">PillPilot</p>
        <h1 className="mt-1 text-2xl font-semibold">Hi, {user.name.split(" ")[0]}</h1>
        <p className="mt-1 text-sm opacity-90">
          {user.name} · {age(user.dob)} years
        </p>
      </header>

      <div className="flex flex-1 flex-col gap-5 p-5">
        {/* Primary action */}
        <Link
          href="/capture"
          className="flex items-center justify-center gap-2 rounded-2xl bg-brand px-5 py-4 text-center text-base font-semibold text-white shadow-sm transition active:scale-[0.99]"
        >
          📷 Scan a new prescription
        </Link>

        {/* Ongoing medications */}
        <section>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Current medications
          </h2>
          <ul className="flex flex-col gap-2">
            {ongoing.map((m) => (
              <li
                key={m.id}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3"
              >
                <div className="flex items-baseline justify-between">
                  <span className="font-medium">{m.name}</span>
                  <span className="text-sm text-slate-500">{m.dosage}</span>
                </div>
                <p className="text-xs text-slate-500">
                  {m.frequency} · {m.reason}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* Conditions */}
        <section>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Health conditions
          </h2>
          <div className="flex flex-wrap gap-2">
            {currentConditions.map((c) => (
              <span
                key={c.id}
                className="rounded-full bg-brand-light px-3 py-1 text-sm text-brand-dark"
              >
                {c.name}
              </span>
            ))}
          </div>
        </section>

        {/* Prescriptions */}
        <section>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Prescriptions
          </h2>
          {user.prescriptions.length === 0 ? (
            <p className="text-sm text-slate-400">
              No prescriptions yet. Scan one to get started.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {user.prescriptions.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/prescription/${p.id}`}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3"
                  >
                    <div>
                      <p className="font-medium">
                        {p.diagnosisText ?? "Prescription"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {p.items.length} medication
                        {p.items.length === 1 ? "" : "s"} ·{" "}
                        {new Date(p.capturedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="text-brand">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
