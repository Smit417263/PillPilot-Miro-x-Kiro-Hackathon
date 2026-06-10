import { getDemoUser } from "@/lib/data";
import CaptureClient from "./CaptureClient";

export const dynamic = "force-dynamic";

export default async function CapturePage() {
  const user = await getDemoUser();

  if (!user) {
    return (
      <main className="flex flex-1 items-center justify-center p-6 text-center text-sm text-slate-500">
        No demo user found. Run <code className="mx-1">npm run db:seed</code> first.
      </main>
    );
  }

  return <CaptureClient userId={user.id} />;
}
