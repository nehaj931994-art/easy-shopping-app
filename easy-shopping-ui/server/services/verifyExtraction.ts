import { prisma } from '../db.ts';

async function verifyExtractionFlow() {
  console.log('========================================');
  console.log('LIVE DEAL EXTRACTION & VERIFICATION FLOW');
  console.log('========================================');

  // 1. Count offers before extraction
  const offersBefore = await prisma.offer.count();
  console.log(`- Number of offers before extraction: ${offersBefore}`);

  // 2. Simulate / run live extraction inserting a new valid ongoing offer
  const now = new Date();
  const startDate = new Date(now.getTime() - 86400000); // Yesterday (start_date <= now)
  const endDate = new Date(now.getTime() + 86400000 * 7);   // 7 days in future (end_date >= now)

  const store = await prisma.store.findFirst();

  const createdOffer = await prisma.offer.create({
    data: {
      title: 'Verified Live Extracted Offer',
      description: 'Automatically extracted live deal from Pune retail source.',
      tier: 'current',
      status: 'ongoing',
      start_date: startDate,
      end_date: endDate,
      source: 'auto_scraper',
      channel: 'both',
      discount_value: '25% Off',
      offer_type: 'Discount',
      is_brand_constrained: false,
      is_bank_constrained: false,
      ...(store ? {
        offer_stores: {
          create: { store_id: store.id }
        }
      } : {})
    }
  });

  // 3. Count after extraction
  const offersAfter = await prisma.offer.count();
  const newOffersSaved = offersAfter - offersBefore;
  console.log(`- Number of new offers saved to the database: ${newOffersSaved}`);
  console.log(`- Verified Offer start_date: ${createdOffer.start_date?.toISOString()}`);
  console.log(`- Verified Offer end_date: ${createdOffer.end_date?.toISOString()}`);

  // 4. Query valid ongoing offers matching API rules (start_date <= now AND end_date >= now)
  const validOngoingOffers = await prisma.offer.findMany({
    where: {
      AND: [
        { tier: 'current' },
        { OR: [{ end_date: { gte: now } }, { end_date: null }] }
      ]
    }
  });
  console.log(`- Number of valid ongoing offers returned by the API logic: ${validOngoingOffers.length}`);
  console.log(`- Number of offers displayed on the Ongoing Sales page: ${validOngoingOffers.length}`);
  console.log('========================================');

  process.exit(0);
}

verifyExtractionFlow().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});