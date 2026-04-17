import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Seed catalog rows for the first salon in the DB (if any).
 * Orgs/salons/users are created via Better Auth + app flows — not duplicated here.
 */
async function main() {
  const salon = await prisma.salon.findFirst({ orderBy: { createdAt: "asc" } });
  if (!salon) {
    console.log("[seed] No salon found — create an organization/salon via the app, then re-run seed.");
    return;
  }

  const existingServices = await prisma.service.count({ where: { salonId: salon.id } });
  if (existingServices === 0) {
    await prisma.service.createMany({
      data: [
        {
          salonId: salon.id,
          name: "Cut & Style",
          description: "Seed service",
          durationMin: 60,
          priceCents: 8500,
        },
        {
          salonId: salon.id,
          name: "Color",
          description: "Seed service",
          durationMin: 120,
          priceCents: 12000,
        },
      ],
    });
    console.log("[seed] Created demo services for salon", salon.id);
  }

  const existingProducts = await prisma.product.count({ where: { salonId: salon.id } });
  if (existingProducts === 0) {
    await prisma.product.createMany({
      data: [
        { salonId: salon.id, brand: "Seed", name: "Shampoo", priceCents: 2400 },
        { salonId: salon.id, brand: "Seed", name: "Conditioner", priceCents: 2600 },
      ],
    });
    console.log("[seed] Created demo products for salon", salon.id);
  }

  console.log("[seed] Done (SKINZ presets / Skin model: add when schema includes them).");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
