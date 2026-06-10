import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Clean slate so the seed is idempotent for demos.
  await prisma.explanation.deleteMany();
  await prisma.prescriptionItem.deleteMany();
  await prisma.prescription.deleteMany();
  await prisma.allergy.deleteMany();
  await prisma.statusEffect.deleteMany();
  await prisma.condition.deleteMany();
  await prisma.medication.deleteMany();
  await prisma.user.deleteMany();

  const harold = await prisma.user.create({
    data: {
      name: "Harold Menezes",
      dob: new Date("1948-03-12"),
      notes:
        "Lives alone, anxious about hospitals, low medical literacy. Prefers things explained simply.",
      medications: {
        create: [
          { name: "Metformin", dosage: "500 mg", frequency: "twice daily", reason: "Type 2 diabetes", startedOn: "2016-05", status: "ongoing" },
          { name: "Lisinopril", dosage: "10 mg", frequency: "once daily", reason: "Hypertension", startedOn: "2018-01", status: "ongoing" },
          { name: "Atorvastatin", dosage: "20 mg", frequency: "once at night", reason: "High cholesterol", startedOn: "2019-09", status: "ongoing" },
          { name: "Aspirin (low-dose)", dosage: "81 mg", frequency: "once daily", reason: "Cardiac prevention", startedOn: "2020-02", status: "ongoing" },
          { name: "Sertraline", dosage: "50 mg", frequency: "once daily", reason: "Depression / anxiety", startedOn: "2021-06", status: "ongoing" },
          { name: "Amoxicillin", dosage: "500 mg", reason: "Chest infection (short course)", endedOn: "2023-11", status: "past" },
          { name: "Tramadol", dosage: "50 mg", reason: "Post-surgery pain", endedOn: "2022-08", status: "past" },
        ],
      },
      conditions: {
        create: [
          { name: "Type 2 diabetes", diagnosedOn: "2016", status: "current" },
          { name: "Hypertension", diagnosedOn: "2018", status: "current" },
          { name: "High cholesterol", diagnosedOn: "2019", status: "current" },
          { name: "Chronic kidney disease, stage 3", diagnosedOn: "2022", status: "current" },
          { name: "Depression / generalized anxiety", diagnosedOn: "2021", status: "current" },
          { name: "Gastric ulcer", diagnosedOn: "2017", status: "past" },
          { name: "Knee replacement surgery", diagnosedOn: "2022", status: "past" },
        ],
      },
      statusEffects: {
        create: [
          { label: "Mild cognitive decline (forgets recent instructions)", status: "current" },
          { label: "Reduced kidney function (affects drug clearance)", status: "current" },
          { label: "Post-surgical recovery", status: "past" },
        ],
      },
      allergies: {
        create: [
          { substance: "Penicillin", reaction: "Rash, swelling" },
          { substance: "Ibuprofen / NSAIDs", reaction: "Stomach bleeding, severe upset" },
        ],
      },
    },
  });

  console.log(`Seeded demo user: ${harold.name} (${harold.id})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
