const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkDatabase() {
  console.log('=== Database Data Check ===\n');
  
  try {
    const totalOffers = await prisma.offer.count();
    const amazonOffers = await prisma.offer.count({ 
      where: { source: "rapidapi_amazon" } 
    });
    
    console.log(`Total offers of any kind in DB: ${totalOffers}`);
    console.log(`Amazon offers in DB: ${amazonOffers}\n`);

    if (amazonOffers > 0) {
      const sample = await prisma.offer.findFirst({
        where: { source: "rapidapi_amazon" },
        select: {
          id: true,
          title: true,
          tier: true,
          status: true,
          channel: true,
          start_date: true,
          end_date: true
        }
      });
      console.log('Sample Amazon Offer Dates & Filters:');
      console.log(sample);
    } else {
      console.log('⚠️ ZERO Amazon offers found. The extraction script did not save them!');
    }

  } catch (error) {
    console.error("Database check failed:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkDatabase();