const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function cleanUpOldDeals() {
  console.log("🧹 Sweeping out old Amazon records and their relational links...");
  
  try {
    // 1. Find the IDs of all Amazon offers
    const offers = await prisma.offer.findMany({
      where: { source: "rapidapi_amazon" },
      select: { id: true }
    });

    const offerIds = offers.map(offer => offer.id);

    if (offerIds.length === 0) {
      console.log("⚠️ No Amazon records found to delete.");
      return;
    }

    console.log(`Found ${offerIds.length} Amazon records. Deleting store links first...`);

    // 2. Delete the blocking relational links in offer_stores
    await prisma.offer_stores.deleteMany({
      where: {
        offer_id: { in: offerIds }
      }
    });

    // 3. Now it is safe to delete the actual offers
    const deleted = await prisma.offer.deleteMany({
      where: {
        id: { in: offerIds }
      }
    });
    
    console.log(`✅ Successfully deleted ${deleted.count} old records!`);
  } catch (error) {
    console.error("❌ Error deleting records:", error);
  } finally {
    await prisma.$disconnect();
  }
}

cleanUpOldDeals();