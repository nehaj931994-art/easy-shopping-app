import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log("Saving a test offer to the database...");

  const newOffer = await prisma.offer.create({
    data: {
      details: "Test shopping offer for Pune retail stores"
    }
  });

  console.log("Successfully saved offer:", newOffer);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });