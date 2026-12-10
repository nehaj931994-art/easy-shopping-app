import { prisma } from '../db.ts';

async function check() {
  const offers = await prisma.offer.findMany({
    where: { source: 'auto_scraper' },
    include: {
      offer_stores: { include: { stores: true } }
    }
  });
  console.log('Scraper offers in DB:', JSON.stringify(offers, null, 2));
  process.exit(0);
}

check();