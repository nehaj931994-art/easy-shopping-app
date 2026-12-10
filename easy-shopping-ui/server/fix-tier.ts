import { prisma } from './db';

async function main() {
  // 1. Tier correction — map to the canonical values the API/frontend expect.
  //    Future-start offers become 'upcoming'; live offers become 'current'.
  await prisma.$executeRawUnsafe(`
    UPDATE offers SET tier = 'upcoming' WHERE start_date > NOW()
  `);
  await prisma.$executeRawUnsafe(`
    UPDATE offers SET tier = 'current'
    WHERE (start_date <= NOW() AND end_date >= NOW())
       OR tier IS NULL
       OR tier NOT IN ('upcoming', 'current', 'annual_sale')
  `);

  // 2. offer_type fallback so discount cards always have a valid type.
  await prisma.$executeRawUnsafe(`
    UPDATE offers SET offer_type = 'flat_discount' WHERE offer_type IS NULL
  `);

  const result = await prisma.$queryRawUnsafe(
    `SELECT id, title, tier, channel, offer_type, start_date, end_date FROM offers ORDER BY id`,
  );
  console.log('After fix:', JSON.stringify(result, null, 2));

  await prisma.$disconnect();
}

main();