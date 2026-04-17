const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log("Seeding databases...");

  const partnerPharmacy = await prisma.pharmacy.create({
    data: {
      name: "Nabha Civil Dispensary",
      distanceKm: 2.5,
      isPartner: true,
      medicines: {
        create: [
          { name: "Paracetamol", inStock: false },
          { name: "Amoxicillin", inStock: false },
          { name: "ORS", inStock: false },
          { name: "Cetirizine", inStock: false },
          { name: "Ibuprofen", inStock: false },
        ]
      }
    }
  });
  console.log(`Created Partner Pharmacy: ${partnerPharmacy.name}`);

  const nonPartner1 = await prisma.pharmacy.create({
    data: {
      name: "Gupta Medicals",
      distanceKm: 4.0,
      phone: "+919876543210",
      isPartner: false,
    }
  });

  const nonPartner2 = await prisma.pharmacy.create({
    data: {
      name: "Kisan Medicos",
      distanceKm: 5.2,
      phone: "+919988776655",
      isPartner: false,
    }
  });

  console.log(`Created Non-Partner Pharmacies: ${nonPartner1.name}, ${nonPartner2.name}`);

  // Create some initial patients and triage queue items for the dashboard
  const p1 = await prisma.patient.create({
    data: {
      name: "Ramesh Kumar",
      age: 45,
      phone: "9876543210",
      village: "Nabha",
      triageAssessments: {
        create: {
          symptoms: JSON.stringify({ fever: true, cough: true, spO2: 98 }),
          baseRiskLevel: "MODERATE",
          syncedStatus: true
        }
      }
    }
  });

  const p2 = await prisma.patient.create({
    data: {
      name: "Sita Devi",
      age: 60,
      phone: "9988776655",
      village: "Kular",
      triageAssessments: {
        create: {
          symptoms: JSON.stringify({ chestPain: true, breathlessness: true, spO2: 88 }),
          baseRiskLevel: "CRITICAL",
          syncedStatus: true,
          // Set createdAt back 2 hours to test starvation priority
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
        }
      }
    }
  });

  console.log("Seeded basic patients and triage data");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
