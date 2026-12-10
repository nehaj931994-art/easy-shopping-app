import { prisma } from './db';

async function main() {
  // Check offer counts by tier
  const total = await prisma.offer.count();
  const byTier = await prisma.$queryRawUnsafe(`
    SELECT tier, COUNT(*)::int as count FROM offers GROUP BY tier ORDER BY tier
  `);
  
  // Check offers with stores
  const withStores = await prisma.$queryRawUnsafe(`
    SELECT COUNT(DISTINCT o.id)::int as count
    FROM offers o
    JOIN offer_stores os ON os.offer_id = o.id
  `);

  // Sample offers (all fields needed for OngoingPage)
  const sample = await prisma.offer.findMany({
    take: 3,
    select: {
      id: true,
      title: true,
      tier: true,
      channel: true,
      offer_type: true,
      start_date: true,
      end_date: true,
      discount_value: true,
      min_spend: true,
      confidence_score: true,
      exclusions: true,
    },
  });

  // Check if any offers have bank_cards linked
  const withBankCards = await prisma.$queryRawUnsafe(`
    SELECT COUNT(DISTINCT o.id)::int as count
    FROM offers o
    JOIN offer_bank_cards obc ON obc.offer_id = o.id
  `);

  // Check if any offers have end_date in the future
  const futureOffers = await prisma.$queryRawUnsafe(`
    SELECT COUNT(*)::int as count FROM offers WHERE end_date >= NOW()
  `);

  // Check all available tiers
  const allTiers = await prisma.$queryRawUnsafe(`
    SELECT DISTINCT tier FROM offers ORDER BY tier
  `);

  console.log('=== Database Data Check ===\n');
  console.log(`Total offers: ${total}`);
  console.log(`Offers with future end_date: ${(futureOffers as any[])[0]?.count || 0}`);
  console.log(`Offers linked to stores: ${(withStores as any[])[0]?.count || 0}`);
  console.log(`Offers with bank cards: ${(withBankCards as any[])[0]?.count || 0}`);
  console.log('\nBy tier:', JSON.stringify(byTier));
  console.log('\nAvailable tiers:', JSON.stringify(allTiers));
  console.log('\nSample offers:', JSON.stringify(sample, null, 2));

  // Check stores
  const storeCount = await prisma.store.count();
  console.log(`\nTotal stores: ${storeCount}`);

  // Check if any offers have tier='current'
  const currentOffers = await prisma.offer.count({ where: { tier: 'current' } });
  console.log(`Offers with tier='current': ${currentOffers}`);

  await prisma.$disconnect();
}

main();