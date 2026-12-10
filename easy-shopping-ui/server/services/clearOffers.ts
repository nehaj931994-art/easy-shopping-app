import { prisma } from '../db.ts';

async function clear() {
  // Find all auto_scraper offers first
  const scraperOffers = await prisma.offer.findMany({
    where: { source: 'auto_scraper' },
    select: { id: true },
  });

  const offerIds = scraperOffers.map(o => o.id);

  if (offerIds.length > 0) {
    // Delete dependent relations first to avoid foreign key violations
    await prisma.offer_stores.deleteMany({ where: { offer_id: { in: offerIds } } });
    await prisma.offer_brands.deleteMany({ where: { offer_id: { in: offerIds } } });
    await prisma.offer_bank_cards.deleteMany({ where: { offer_id: { in: offerIds } } });
    await prisma.offer_clothing_categories.deleteMany({ where: { offer_id: { in: offerIds } } });

    // Now safely delete the offers
    const result = await prisma.offer.deleteMany({
      where: { id: { in: offerIds } },
    });
    console.log(`Successfully deleted ${result.count} scraper offers and relations.`);
  } else {
    console.log('No scraper offers found to delete.');
  }

  process.exit(0);
}

clear();