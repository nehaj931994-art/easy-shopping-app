import express from 'express';
import axios from 'axios';
import { prisma } from '../db';

const router = express.Router();

// Direct credentials to bypass .env loading issues
const WHATSAPP_ACCESS_TOKEN = "EAAM4haInTzYBSZCTcoZBAfCC9FeXplGlHEZA28bZAPuX9VQiZATZAoSq3tU9Tjfb0wzmJdZCIFas0ZB8DhwDUN5meZAsJAP3PZBwGm0tFpK7jANuArpnIJgFDwUZBfIma7YnTtS2bSwyMHeIAA4eDVJ2XZCZAfts5qKCn3HLBNhsDDIvnQO0p0Sg4JFUq5fZAscXOnIreC5VtF1QKwmHDX93iYgZAR64NOEkhkyD0710jUzA4gJcmppQFR9FwVYI3EzlIlI7na33XP1e5ZA2Dj6658IPy8uK";
const PHONE_NUMBER_ID = "1449924381527512";
const VERIFY_TOKEN = "easy_shopping_pune_secure_token_123";

// 1. Webhook Verification (GET)
router.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token) {
    if (mode === 'subscribe' && token === VERIFY_TOKEN) {
      console.log('[WhatsApp] Webhook verified successfully!');
      res.status(200).send(challenge);
    } else {
      res.sendStatus(403);
    }
  } else {
    res.sendStatus(400);
  }
});

// 2. Helper: Send Interactive Menu
async function sendOfferCategoriesMenu(recipientPhone: string) {
  const url = `https://graph.facebook.com/v25.0/${PHONE_NUMBER_ID}/messages`;

  const payload = {
    messaging_product: "whatsapp",
    to: recipientPhone,
    type: "interactive",
    interactive: {
      type: "list",
      header: { type: "text", text: "Easy Shopping Assistant" },
      body: { text: "Discover the best retail deals across Pune. What are you looking for today?" },
      footer: { text: "Select an option below" },
      action: {
        button: "Explore Options",
        sections: [
          {
            title: "Deals & Sales",
            rows: [
              { id: "opt_ongoing", title: "Ongoing Offers", description: "Current active deals in Pune" },
              { id: "opt_upcoming", title: "Upcoming Sales", description: "Sneak peek at future sales" }
            ]
          },
          {
            title: "Categories",
            rows: [
              { id: "cat_women", title: "Women's Fashion", description: "Sarees, ethnic & western" },
              { id: "cat_men", title: "Men's Fashion", description: "Suiting, shirting & casuals" },
              { id: "cat_kids", title: "Kids", description: "Apparel for children" }
            ]
          },
          {
            title: "Explore by Store",
            rows: [
              { id: "nav_offline", title: "Offline Stores (Pune)", description: "Laxmi Rd, Kothrud, Malls" },
              { id: "nav_online", title: "Online Stores", description: "Myntra, Ajio, Tata CLiQ" },
              { id: "nav_brands", title: "Top Brands", description: "Levi's, Westside, Lifestyle" }
            ]
          },
          {
            title: "Savings",
            rows: [
              { id: "opt_bank", title: "Bank Offers", description: "HDFC, Axis, SBI, ICICI discounts" }
            ]
          }
        ]
      }
    }
  };

  await axios.post(url, payload, {
    headers: { Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`, "Content-Type": "application/json" }
  });
}

// 3. Helper: Send Text Message
async function sendTextMessage(recipientPhone: string, textBody: string) {
  await axios.post(`https://graph.facebook.com/v25.0/${PHONE_NUMBER_ID}/messages`, {
    messaging_product: "whatsapp",
    to: recipientPhone,
    type: "text",
    text: { body: textBody }
  }, {
    headers: { Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`, "Content-Type": "application/json" }
  });
}

// 4. Main Bot Logic & Prisma Database Queries
async function handleWhatsAppInteraction(senderPhone: string, userText: string, selectedId: string | null) {
  const normalizedText = (userText || "").toLowerCase().trim();
  
  if (
    normalizedText.includes('best deals') || 
    normalizedText.includes('hello') || 
    normalizedText === 'hi' || 
    normalizedText === 'menu'
  ) {
    await sendOfferCategoriesMenu(senderPhone);
    return;
  }

  try {
    let replyText = "";

    switch (selectedId) {
      case 'opt_ongoing':
        const ongoing = await prisma.$queryRawUnsafe<any[]>(`
          SELECT title, description FROM offers WHERE status = 'ongoing' LIMIT 5
        `);
        replyText = "🔥 *Current Ongoing Deals in Pune:*\n\n";
        ongoing.forEach((o, i) => replyText += `${i + 1}. *${o.title}*\n${o.description}\n\n`);
        break;

      case 'opt_upcoming':
        const upcoming = await prisma.$queryRawUnsafe<any[]>(`
          SELECT o.title, o.description, s.name as store_name
          FROM offers o
          JOIN offer_stores os ON o.id = os.offer_id
          JOIN stores s ON os.store_id = s.id
          WHERE o.status = 'upcoming' 
          ORDER BY CASE WHEN s.name ILIKE '%Pallod%' THEN 1 ELSE 2 END, o.created_at DESC
          LIMIT 5
        `);
        replyText = "📅 *Upcoming Sales (Sneak Peek):*\n\n";
        upcoming.forEach((o, i) => replyText += `${i + 1}. *${o.store_name}*: ${o.title}\n${o.description}\n\n`);
        break;

      case 'cat_men':
        const menDeals = await prisma.$queryRawUnsafe<any[]>(`
          SELECT o.title, s.name as store_name 
          FROM offers o
          JOIN offer_stores os ON o.id = os.offer_id
          JOIN stores s ON os.store_id = s.id
          JOIN offer_clothing_categories occ ON o.id = occ.offer_id
          JOIN clothing_categories cc ON occ.clothing_category_id = cc.id
          WHERE (cc.master_category ILIKE '%men%' OR cc.sub_category ILIKE '%suiting%')
          AND s.name NOT ILIKE '%Jaihind Mill%'
          LIMIT 5
        `);
        replyText = "👔 *Men's Fashion Deals (Suiting & Shirting):*\n\n";
        menDeals.forEach((o, i) => replyText += `${i + 1}. *${o.store_name}*: ${o.title}\n`);
        if (menDeals.length === 0) replyText += "Check out Jaihind Retail (Laxmi Road, Kothrud) for ongoing suiting offers.";
        break;

      case 'cat_women':
        replyText = "👗 *Women's Fashion (Sarees & Ethnic):*\nExplore exclusive ongoing collections at Swamini Sarees (Laxmi Road) and upcoming drops at Pallod (Deccan). Reply with 'Menu' to search more.";
        break;

      case 'nav_offline':
        replyText = "📍 *Top Offline Destinations in Pune:*\n• Amanora & Seasons Mall (Shoppers Stop, Lifestyle)\n• Laxmi Road (Swamini, Kasat)\n• Deccan / Bhandarkar Rd (Pallod)\n• Chinchwad & Aundh (Jaihind Retail)";
        break;

      case 'opt_bank':
        replyText = "💳 *Bank & Card Savings:*\n• *HDFC Regalia Platinum*: Extra reward points at Shoppers Stop.\n• *Axis, SBI & ICICI*: Instant discounts across major Pune mall outlets.";
        break;
        
      default:
        if (selectedId) {
          replyText = "Thanks for browsing Easy Shopping! Type 'Menu' to see all categories and offers again.";
        }
    }

    if (replyText) await sendTextMessage(senderPhone, replyText);
    
  } catch (err) {
    console.error("[WhatsApp] Database error:", err);
    await sendTextMessage(senderPhone, "We are fetching the latest deals for you. Please type 'Menu' to try again.");
  }
}

// 5. Webhook Message Receiver (POST) with Status Filter & Debug Logger
router.post('/webhook', async (req, res) => {
  try {
    const body = req.body;
    console.log('[WhatsApp Webhook DEBUG] Full Payload:', JSON.stringify(body, null, 2));
    
    const value = body.entry?.[0]?.changes?.[0]?.value;

    if (value?.statuses) {
      console.log('[WhatsApp Status Update]: Message status changed to', value.statuses[0]?.status);
      return res.sendStatus(200);
    }

    const message = value?.messages?.[0];
    if (message) {
      const senderPhone = message.from;
      const userText = message.text?.body || "";
      const selectedId = message.interactive?.list_reply?.id || null;
      
      console.log(`[WhatsApp] Incoming message from ${senderPhone}: text="${userText}", selectedId="${selectedId}"`);
      await handleWhatsAppInteraction(senderPhone, userText, selectedId);
    }

    res.sendStatus(200);
  } catch (error) {
    console.error("[WhatsApp] Webhook POST Error:", error);
    res.sendStatus(500);
  }
});

export default router;