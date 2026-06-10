import { prisma } from "@/lib/prisma";

/**
 * Hackathon shortcut: there is exactly one seeded demo user (Harold).
 * We always operate on the first user in the DB instead of building auth.
 */
export async function getDemoUser() {
  return prisma.user.findFirst({
    include: {
      medications: true,
      conditions: true,
      statusEffects: true,
      allergies: true,
      prescriptions: {
        orderBy: { capturedAt: "desc" },
        include: { items: true, explanation: true },
      },
    },
  });
}

export type DemoUser = NonNullable<Awaited<ReturnType<typeof getDemoUser>>>;
