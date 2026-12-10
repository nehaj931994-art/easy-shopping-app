const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testQuery() {
  const now = new Date().toISOString();
  const query = `
    SELECT o.id, o.title, o.start_date, o.end_date, o.tier, o.source
    FROM offers o
    WHERE o.end_date >= '${now}'
      AND o.start_date <= '${now}'
      AND o.title NOT ILIKE '%mill%'
      AND o.title NOT ILIKE '%manufactur%'
      AND o.title NOT ILIKE '%industrial%'
      AND o.title NOT ILIKE '%factory%'
      AND o.title NOT ILIKE '%plant%'
      AND o.title NOT ILIKE '%engineering%'
      AND o.title NOT ILIKE '%textile mill%'
      AND o.title NOT ILIKE '%spinning%'
      AND o.title NOT ILIKE '%weaving%'
    ORDER BY o.id DESC
    LIMIT 20;
  `;
  
  const results = await prisma.$queryRawUnsafe(query);
  console.log(`Total matching ongoing offers: ${results.length}`);
  console.log('Top matching rows:', results);
  await prisma.$disconnect();
}

testQuery();