const { PrismaClient } = require('@prisma/client');
const cron = require('node-cron');

const prisma = new PrismaClient();

async function fetchAndSaveDeals() {
  console.log("🚀 Requesting live Amazon deals...");

  const url = 'https://real-time-amazon-data.p.rapidapi.com/search?query=festival+sale&country=IN';
  const options = {
    method: 'GET',
    headers: {
      'x-rapidapi-key': '67b5701701msh9a14e7940df80ebp14b1e6jsnb7ee2e5bf65c',
      'x-rapidapi-host': 'real-time-amazon-data.p.rapidapi.com'
    }
  };

  try {
    // 1. Ensure Sale Event exists with a safely generated ID
    let saleEvent = await prisma.sale_events.findFirst({
      where: { event_name: "Amazon Great Indian Festival" }
    });

    if (!saleEvent) {
      const maxEvent = await prisma.sale_events.aggregate({ _max: { id: true } });
      const nextEventId = (maxEvent._max.id || 0) + 1;
      
      saleEvent = await prisma.sale_events.create({
        data: {
          id: nextEventId, 
          event_name: "Amazon Great Indian Festival",
          start_date: new Date(),
          end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        }
      });
      console.log(`✨ Created sale event with ID: ${nextEventId}`);
    }

    // 2. Ensure Store exists with a safely generated ID
    let store = await prisma.Store.findFirst({
      where: { name: "Amazon India" }
    });

    if (!store) {
      const maxStore = await prisma.Store.aggregate({ _max: { id: true } });
      const nextStoreId = (maxStore._max.id || 0) + 1;

      store = await prisma.Store.create({
        data: {
          id: nextStoreId,
          name: "Amazon India",
          store_type: "Online Marketplace",
          category: "E-Commerce"
        }
      });
      console.log(`✨ Created store entry with ID: ${nextStoreId}`);
    }

    // 3. Fetch live data
    const response = await fetch(url, options);
    const result = await response.json();
    const products = result.data?.products || result.data || [];

    if (products.length === 0) {
      console.log("⚠️ No products returned from the API.");
      return;
    }

    console.log(`📦 Received ${products.length} products. Saving with relational links and UI filters...`);

    let savedCount = 0;

    for (const item of products) {
      const title = item.product_title || item.title || "Amazon Deal";
      const price = item.product_price || item.price || "N/A";
      const brand = item.brand || "Amazon Retail";

      await prisma.offer.create({
        data: {
          title: title,
          discount_value: String(price),
          brand_name: brand,
          store_name: "Amazon India",
          source: "rapidapi_amazon",
          status: "Active",
          channel: "both", // Matches the 'offline' | 'online' | 'both' requirement
          tier: "current", // Required by the tier filter
        // start_date: new Date(), // Required by status === 'ongoing'
          //end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Required by end_date >= now

start_date: new Date(Date.now() - 24 * 60 * 60 * 1000), 
          end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),

          event_id: saleEvent.id,
          offer_stores: {
            create: {
              store_id: store.id
            }
          }
        }
      });

      savedCount++;
    }

    console.log(`✅ Saved ${savedCount} live offers fully linked and formatted for the UI!`);

  } catch (error) {
    console.error("❌ Error fetching or saving deals:", error);
  }
}

// Immediate execution to populate database now
console.log("⏳ Starting live automated pipeline...");
fetchAndSaveDeals();

// Daily background schedule (8:00 AM)
cron.schedule('0 8 * * *', () => {
  console.log("⏰ Daily timer triggered! Fetching new live deals...");
  fetchAndSaveDeals();
});