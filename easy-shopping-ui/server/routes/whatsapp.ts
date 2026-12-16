import express from 'express';
import axios from 'axios';
import { prisma } from '../db';
import { resolveOfficialOfferUrl } from '../services/liveOfferSync';

const router = express.Router();

// Prefer Render/env secrets if set, falling back to existing configured credentials
const WHATSAPP_ACCESS_TOKEN =
  process.env.WHATSAPP_ACCESS_TOKEN ||
  'EAAM4haInTzYBSZCTcoZBAfCC9FeXplGlHEZA28bZAPuX9VQiZATZAoSq3tU9Tjfb0wzmJdZCIFas0ZB8DhwDUN5meZAsJAP3PZBwGm0tFpK7jANuArpnIJgFDwUZBfIma7YnTtS2bSwyMHeIAA4eDVJ2XZCZAfts5qKCn3HLBNhsDDIvnQO0p0Sg4JFUq5fZAscXOnIreC5VtF1QKwmHDX93iYgZAR64NOEkhkyD0710jUzA4gJcmppQFR9FwVYI3EzlIlI7na33XP1e5ZA2Dj6658IPy8uK';
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID || '1449924381527512';
const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || 'easy_shopping_pune_secure_token_123';
const GRAPH_API_URL = `https://graph.facebook.com/v25.0/${PHONE_NUMBER_ID}/messages`;

// Strict clothing-only SQL & runtime guards
const GENUINE_CLOTHING_PG_REGEX =
  '\\y(cloth(es|ing)?|apparel|garments?|menswear|womenswear|kidswear|fashion\\s*wear|t-?shirts?|tees?|polo\\s*shirts?|shirts?|jeans|denims?|trousers?|chinos|pants|slacks|suits?|tuxedos?|blazers?|waistcoats?|jackets?|coats?|shorts|bermudas?|capris?|track\\s*pants?|joggers?|sweatpants?|activewear|sportswear|athleisure|kurtas?|kurtis?|kurta\\s*sets?|ethnic\\s*wear|festive\\s*wear|traditional\\s*wear|sherwanis?|lehengas?|sarees?|saris?|salwar|anarkali|dupatta|palazzo|tops?|tunics?|blouses?|dresses|dress|gowns?|jumpsuits?|skirts?|leggings?|jeggings?|sleepwear|nightwear|night\\s*suits?|pyjamas?|pajamas?|loungewear|innerwear|undergarments?|boxers?|briefs?|vests?|lingerie|bras?|frocks?|rompers?|onesies?|dungarees?|sweaters?|cardigans?|pullovers?|hoodies?|winterwear|bodysuits?)\\y';

const PURE_CLOTHING_BRANDS_PG_REGEX =
  "\\y(allen\\s*solly|van\\s*heusen|louis\\s*philippe|peter\\s*england|fabindia|biba|w\\s*for\\s*woman|manyavar|levi'?s|zara|h&m|uniqlo|pantaloons|max\\s*fashion|westside|jaihind|pallod|raymond|blackberrys|park\\s*avenue|colorplus|arrow|us\\s*polo|u\\.s\\.\\s*polo|jack\\s*&\\s*jones|vero\\s*moda|only|aurelia|global\\s*desi|pepe\\s*jeans|wrangler|lee|spykar|mufti|flying\\s*machine|bewakoof|souled\\s*store|snitch|rare\\s*rabbit)\\y";

const NON_CLOTHING_PG_REGEX =
  '\\y(footwear|shoes?|sneakers?|sandals?|heels?|boots?|slippers?|flip-?flops?|loafers?|floaters?|clogs?|crocs|bata|skechers|campus\\s*shoes|metro\\s*shoes|mochi|woodland|relaxo|paragon|khadim|electronics?|smartphones?|mobiles?|phones?|iphones?|laptops?|tablets?|ipads?|tvs?|televisions?|refrigerators?|fridges?|washing\\s*machines?|air\\s*conditioners?|microwaves?|appliances?|kitchenware|cookware|home\\s*decor|furniture|mattress(es)?|bedsheets?|curtains?|headphones?|earbuds?|earphones?|speakers?|smartwatch(es)?|watches?|wrist\\s*watches?|handbags?|bags?|backpacks?|luggage|suitcases?|trolleys?|wallets?|belts?|sunglasses?|eyewear|spectacles?|perfumes?|fragrances?|cosmetics?|makeup|skincare|beauty|grooming|jewellery|jewelry|gold|diamond|silver|groceries?|grocery|supermarket|food|dining|restaurants?|cafes?|flights?|hotels?|travel|movies?|tickets?|gaming|consoles?|toys?|books?|stationery|pet\\s*supplies|automotive|tyres?|bikes?|cars?)\\y';

const FOOTWEAR_BRANDS_PG_REGEX =
  '\\y(bata|skechers|crocs|campus\\s*shoes|metro\\s*shoes|mochi|relaxo|paragon|khadim)\\y';

const BLOCKED_MILLS_PG_REGEX =
  '\\y(mill|mills|manufacturing|industrial|factory|plant)\\y';

const BANK_KEYWORDS_PG_REGEX =
  '\\y(hdfc|icici|sbi|axis|kotak|idfc|indusind|hsbc|amex|yes\\s*bank|bob|card|cashback)\\y';

const PUNE_LOCALITIES = [
  'laxmi road',
  'kothrud',
  'aundh',
  'deccan',
  'bhandarkar road',
  'fc road',
  'jm road',
  'camp',
  'mg road',
  'koregaon park',
  'viman nagar',
  'kharadi',
  'hadapsar',
  'magarpatta',
  'amanora',
  'seasons mall',
  'phoenix',
  'baner',
  'balewadi',
  'wakad',
  'hinjewadi',
  'pimpri',
  'chinchwad',
  'pcmc',
  'kondhwa',
  'bibwewadi',
  'sinhgad road',
  'karve nagar',
  'swargate',
  'shivajinagar',
  'bavdhan',
  'pashan',
];

const SUBCATEGORY_KEYWORDS: { pattern: RegExp; dbTerm: string; label: string }[] = [
  { pattern: /\b(dresses|dress|gown|gowns|maxi|midi|jumpsuit)\b/i, dbTerm: 'dress', label: 'Dresses' },
  { pattern: /\b(frocks?|rompers?|onesies?|bodysuits?)\b/i, dbTerm: 'frock', label: 'Frocks & Kids Sets' },
  { pattern: /\b(sarees?|saris?)\b/i, dbTerm: 'saree', label: 'Sarees' },
  { pattern: /\b(kurtas?|kurtis?|kurta\s*sets?|salwar|anarkali)\b/i, dbTerm: 'kurta', label: 'Kurtas & Kurtis' },
  { pattern: /\b(ethnic|festive|traditional|lehengas?|sherwanis?)\b/i, dbTerm: 'ethnic', label: 'Ethnic Wear' },
  { pattern: /\b(t-?shirts?|tees?|polo)\b/i, dbTerm: 't-shirt', label: 'T-Shirts' },
  { pattern: /\b(casual\s*shirts?|formal\s*shirts?|shirts?)\b/i, dbTerm: 'shirt', label: 'Shirts' },
  { pattern: /\b(tops?|tunics?|blouses?)\b/i, dbTerm: 'top', label: 'Tops' },
  { pattern: /\b(jeans|denims?)\b/i, dbTerm: 'jeans', label: 'Jeans' },
  { pattern: /\b(trousers?|chinos|formal\s*pants|pants)\b/i, dbTerm: 'trouser', label: 'Trousers' },
  { pattern: /\b(suits?|blazers?|tuxedos?|suiting)\b/i, dbTerm: 'suit', label: 'Suits & Blazers' },
  { pattern: /\b(skirts?|leggings?|jeggings?)\b/i, dbTerm: 'skirt', label: 'Skirts & Leggings' },
  { pattern: /\b(activewear|sportswear|track\s*pants?|joggers?|gym\s*wear)\b/i, dbTerm: 'activewear', label: 'Activewear' },
  { pattern: /\b(sweaters?|hoodies?|jackets?|winterwear|cardigans?)\b/i, dbTerm: 'sweater', label: 'Winterwear' },
  { pattern: /\b(sleepwear|nightwear|night\s*suits?|pyjamas?|innerwear|lingerie)\b/i, dbTerm: 'sleepwear', label: 'Sleepwear & Innerwear' },
];

interface ParsedWhatsAppQuery {
  isMenuOnly: boolean;
  isDealOfTheDay: boolean;
  statuses: ('ongoing' | 'upcoming' | 'annual')[];
  masterCategory: 'Men' | 'Women' | 'Kids' | null;
  subcategoryTerm: string | null;
  subcategoryLabel: string | null;
  locality: string | null;
  maxPrice: number | null;
  channel: 'offline' | 'online' | null;
  bankOnly: boolean;
  freeKeyword: string | null;
  summaryHeading: string;
}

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
  const payload = {
    messaging_product: 'whatsapp',
    to: recipientPhone,
    type: 'interactive',
    interactive: {
      type: 'list',
      header: { type: 'text', text: 'Easy Shopping Pune' },
      body: {
        text: 'Discover live clothing deals across Pune! Select an option below or type what you need (e.g., "Women\'s dresses on sale", "Men\'s clothing", "Offers under ₹1,000").',
      },
      footer: { text: 'Live Neon DB Clothing Offers' },
      action: {
        button: 'Explore Offers',
        sections: [
          {
            title: 'Deals & Sales',
            rows: [
              { id: 'opt_today', title: "Today's Top Deals", description: 'Best live clothing deals right now' },
              { id: 'opt_ongoing', title: 'Ongoing Offers', description: 'Current active deals in Pune' },
              { id: 'opt_upcoming', title: 'Upcoming Sales', description: 'Sneak peek at future sales' },
            ],
          },
          {
            title: 'Clothing Categories',
            rows: [
              { id: 'cat_women', title: "Women's Clothing", description: 'Dresses, sarees, kurtis & tops' },
              { id: 'cat_men', title: "Men's Clothing", description: 'Shirts, t-shirts, jeans & suits' },
              { id: 'cat_kids', title: "Kids' Clothing", description: 'Frocks, sets & kids apparel' },
            ],
          },
          {
            title: 'Stores & Savings',
            rows: [
              { id: 'nav_offline', title: 'Offline Stores (Pune)', description: 'Laxmi Rd, Kothrud, Malls' },
              { id: 'nav_online', title: 'Online Clothing Deals', description: 'Myntra, Ajio, Tata CLiQ & brands' },
              { id: 'opt_bank', title: 'Bank & Card Discounts', description: 'HDFC, ICICI, SBI, Axis offers' },
            ],
          },
        ],
      },
    },
  };

  try {
    await axios.post(GRAPH_API_URL, payload, {
      headers: {
        Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });
  } catch (err: any) {
    console.error('[WhatsApp] sendOfferCategoriesMenu error:', err.response?.data || err.message);
  }
}

// 3. Helper: Send Text Message (auto-splits if message exceeds WhatsApp 4096-char limit)
async function sendTextMessage(recipientPhone: string, textBody: string) {
  console.log(`\n[WhatsApp Reply Preview -> ${recipientPhone}]:\n${textBody}\n`);

  const MAX_LEN = 3900;
  const chunks: string[] = [];

  if (textBody.length <= MAX_LEN) {
    chunks.push(textBody);
  } else {
    let remaining = textBody;
    while (remaining.length > 0) {
      if (remaining.length <= MAX_LEN) {
        chunks.push(remaining);
        break;
      }
      let splitAt = remaining.lastIndexOf('\n\n', MAX_LEN);
      if (splitAt < 500) splitAt = MAX_LEN;
      chunks.push(remaining.slice(0, splitAt).trim());
      remaining = remaining.slice(splitAt).trim();
    }
  }

  for (const chunk of chunks) {
    try {
      await axios.post(
        GRAPH_API_URL,
        {
          messaging_product: 'whatsapp',
          to: recipientPhone,
          type: 'text',
          text: {
            preview_url: true,
            body: chunk,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
            'Content-Type': 'application/json',
          },
        },
      );
    } catch (err: any) {
      console.error('[WhatsApp] sendTextMessage error:', err.response?.data || err.message);
    }
  }
}

// 4. Parse User Text or Interactive Menu Selection into Structured Query Filters
function parseWhatsAppUserIntent(rawText: string, selectedId: string | null): ParsedWhatsAppQuery {
  const text = (rawText || '').trim();
  const lower = text.toLowerCase();

  if (selectedId) {
    switch (selectedId) {
      case 'opt_today':
        return {
          isMenuOnly: false,
          isDealOfTheDay: true,
          statuses: ['ongoing'],
          masterCategory: null,
          subcategoryTerm: null,
          subcategoryLabel: null,
          locality: null,
          maxPrice: null,
          channel: null,
          bankOnly: false,
          freeKeyword: null,
          summaryHeading: "🔥 *Today's Top Clothing Deals in Pune*",
        };
      case 'opt_ongoing':
        return {
          isMenuOnly: false,
          isDealOfTheDay: false,
          statuses: ['ongoing'],
          masterCategory: null,
          subcategoryTerm: null,
          subcategoryLabel: null,
          locality: null,
          maxPrice: null,
          channel: null,
          bankOnly: false,
          freeKeyword: null,
          summaryHeading: '⚡ *Current Ongoing Clothing Offers*',
        };
      case 'opt_upcoming':
        return {
          isMenuOnly: false,
          isDealOfTheDay: false,
          statuses: ['upcoming'],
          masterCategory: null,
          subcategoryTerm: null,
          subcategoryLabel: null,
          locality: null,
          maxPrice: null,
          channel: null,
          bankOnly: false,
          freeKeyword: null,
          summaryHeading: '📅 *Upcoming Clothing Sales (Sneak Peek)*',
        };
      case 'cat_women':
        return {
          isMenuOnly: false,
          isDealOfTheDay: false,
          statuses: ['ongoing', 'upcoming', 'annual'],
          masterCategory: 'Women',
          subcategoryTerm: null,
          subcategoryLabel: null,
          locality: null,
          maxPrice: null,
          channel: null,
          bankOnly: false,
          freeKeyword: null,
          summaryHeading: "👗 *Women's Clothing Offers*",
        };
      case 'cat_men':
        return {
          isMenuOnly: false,
          isDealOfTheDay: false,
          statuses: ['ongoing', 'upcoming', 'annual'],
          masterCategory: 'Men',
          subcategoryTerm: null,
          subcategoryLabel: null,
          locality: null,
          maxPrice: null,
          channel: null,
          bankOnly: false,
          freeKeyword: null,
          summaryHeading: "👔 *Men's Clothing Offers*",
        };
      case 'cat_kids':
        return {
          isMenuOnly: false,
          isDealOfTheDay: false,
          statuses: ['ongoing', 'upcoming', 'annual'],
          masterCategory: 'Kids',
          subcategoryTerm: null,
          subcategoryLabel: null,
          locality: null,
          maxPrice: null,
          channel: null,
          bankOnly: false,
          freeKeyword: null,
          summaryHeading: "🧒 *Kids' Clothing Offers*",
        };
      case 'nav_offline':
        return {
          isMenuOnly: false,
          isDealOfTheDay: false,
          statuses: ['ongoing', 'upcoming', 'annual'],
          masterCategory: null,
          subcategoryTerm: null,
          subcategoryLabel: null,
          locality: 'Pune',
          maxPrice: null,
          channel: 'offline',
          bankOnly: false,
          freeKeyword: null,
          summaryHeading: '🏬 *Offline Store Clothing Offers in Pune*',
        };
      case 'nav_online':
        return {
          isMenuOnly: false,
          isDealOfTheDay: false,
          statuses: ['ongoing', 'upcoming', 'annual'],
          masterCategory: null,
          subcategoryTerm: null,
          subcategoryLabel: null,
          locality: null,
          maxPrice: null,
          channel: 'online',
          bankOnly: false,
          freeKeyword: null,
          summaryHeading: '🌐 *Online Clothing Deals*',
        };
      case 'opt_bank':
        return {
          isMenuOnly: false,
          isDealOfTheDay: false,
          statuses: ['ongoing', 'upcoming', 'annual'],
          masterCategory: null,
          subcategoryTerm: null,
          subcategoryLabel: null,
          locality: null,
          maxPrice: null,
          channel: null,
          bankOnly: true,
          freeKeyword: null,
          summaryHeading: '💳 *Bank & Card Clothing Offers*',
        };
      default:
        break;
    }
  }

  // Pure greetings / help / menu requests
  if (/^(hi|hello|hey|namaste|menu|options|help|start)[!?.]*$/i.test(lower)) {
    return {
      isMenuOnly: true,
      isDealOfTheDay: false,
      statuses: [],
      masterCategory: null,
      subcategoryTerm: null,
      subcategoryLabel: null,
      locality: null,
      maxPrice: null,
      channel: null,
      bankOnly: false,
      freeKeyword: null,
      summaryHeading: '',
    };
  }

  // Detect "What's the deal today?" / "best deals today"
  const isDealOfTheDay =
    /\b(deal\s*(?:of\s*the\s*)?today|today'?s?\s*deals?|best\s*deals?|top\s*deals?|hot\s*deals?)\b/i.test(lower);

  // Detect statuses (ongoing / upcoming / annual)
  const statuses: ('ongoing' | 'upcoming' | 'annual')[] = [];
  if (/\b(ongoing|current|active|live|now)\b/i.test(lower)) statuses.push('ongoing');
  if (/\b(upcoming|soon|next|future|sneak\s*peek)\b/i.test(lower)) statuses.push('upcoming');
  if (/\b(annual|mega\s*sale|end\s*of\s*season|eoss)\b/i.test(lower)) statuses.push('annual');

  // Detect master category (Women / Men / Kids)
  let masterCategory: 'Men' | 'Women' | 'Kids' | null = null;
  if (/\b(women|womens|women's|woman|ladies|female|saree|sarees|kurti|kurtis|lehenga)\b/i.test(lower)) {
    masterCategory = 'Women';
  } else if (/\b(kids|kid|kid's|kids'|boys|girls|baby|toddler|frock|frocks|romper)\b/i.test(lower)) {
    masterCategory = 'Kids';
  } else if (/\b(men|mens|men's|man|male|gents|sherwani)\b/i.test(lower)) {
    masterCategory = 'Men';
  }

  // Detect specific clothing subcategory
  let subcategoryTerm: string | null = null;
  let subcategoryLabel: string | null = null;
  for (const sc of SUBCATEGORY_KEYWORDS) {
    if (sc.pattern.test(lower)) {
      subcategoryTerm = sc.dbTerm;
      subcategoryLabel = sc.label;
      break;
    }
  }

  // Detect price threshold (e.g., "under ₹1,000", "below 1500", "less than rs 999")
  let maxPrice: number | null = null;
  const priceMatch = lower.match(/(?:under|below|less\s*than|within|upto|up\s*to)\s*(?:₹|rs\.?|inr)?\s*([\d,]+)/i);
  if (priceMatch?.[1]) {
    const parsedNum = Number(priceMatch[1].replace(/,/g, ''));
    if (Number.isFinite(parsedNum) && parsedNum > 0) {
      maxPrice = parsedNum;
    }
  }

  // Detect Pune or specific Pune locality
  let locality: string | null = null;
  for (const loc of PUNE_LOCALITIES) {
    if (lower.includes(loc)) {
      locality = loc;
      break;
    }
  }
  if (!locality && /\bpune\b/i.test(lower)) {
    locality = 'Pune';
  }

  // Detect channel (offline vs online) & bank offers
  const channel: 'offline' | 'online' | null = /\b(offline|in-?store|mall|near\s*me|near\s*pune)\b/i.test(lower)
    ? 'offline'
    : /\b(online|website|app)\b/i.test(lower)
      ? 'online'
      : null;

  const bankOnly = /\b(bank|credit\s*card|debit\s*card|hdfc|icici|sbi|axis|kotak)\b/i.test(lower);

  // Extract residual brand/store keyword
  const cleanedBrandQuery = lower
    .replace(
      /\b(hi|hello|easyshopping|show|me|find|get|what'?s|what|is|are|the|best|top|today|deal|deals|offer|offers|sale|sales|clothing|clothes|apparel|fashion|for|on|in|near|under|below|less|than|within|rs|inr|and|or|ongoing|upcoming|annual|men|mens|men's|women|womens|women's|kids|kid's|kids'|pune|online|offline)\b/gi,
      ' ',
    )
    .replace(/[₹,?.!]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const freeKeyword =
    !subcategoryTerm && !locality && !bankOnly && cleanedBrandQuery.length >= 2
      ? cleanedBrandQuery
      : null;

  const parts: string[] = [];
  if (isDealOfTheDay) parts.push("Today's Top");
  else if (statuses.length === 1) parts.push(statuses[0].charAt(0).toUpperCase() + statuses[0].slice(1));
  else if (statuses.length > 1) parts.push('Ongoing & Upcoming');

  if (masterCategory) parts.push(`${masterCategory}'s`);
  if (subcategoryLabel) parts.push(subcategoryLabel);
  else parts.push('Clothing');
  parts.push('Offers');

  if (maxPrice) parts.push(`Under ₹${maxPrice.toLocaleString('en-IN')}`);
  if (locality) parts.push(`in ${locality.replace(/\b\w/g, (c) => c.toUpperCase())}`);
  if (freeKeyword) parts.push(`for "${freeKeyword}"`);

  return {
    isMenuOnly: false,
    isDealOfTheDay,
    statuses: statuses.length > 0 ? statuses : isDealOfTheDay ? ['ongoing'] : ['ongoing', 'upcoming', 'annual'],
    masterCategory,
    subcategoryTerm,
    subcategoryLabel,
    locality,
    maxPrice,
    channel,
    bankOnly,
    freeKeyword,
    summaryHeading: `🛍️ *${parts.join(' ')}*`,
  };
}

// 5. Query Live Neon DB Offers with Exact Same Clothing Rules as Web App
async function fetchMatchingClothingOffers(intent: ParsedWhatsAppQuery) {
  const params: any[] = [
    GENUINE_CLOTHING_PG_REGEX,
    PURE_CLOTHING_BRANDS_PG_REGEX,
    NON_CLOTHING_PG_REGEX,
    FOOTWEAR_BRANDS_PG_REGEX,
    BLOCKED_MILLS_PG_REGEX,
  ];

  const whereClauses: string[] = [
    `(o.end_date IS NULL OR o.end_date >= CURRENT_DATE)`,
    `COALESCE(o.brand_name, '') !~* $5`,
    `COALESCE(o.store_name, '') !~* $5`,
    `NOT (
      (COALESCE(o.brand_name, '') || ' ' || COALESCE(o.store_name, '')) ~* $4
      AND (COALESCE(o.title, '') || ' ' || COALESCE(o.description, '')) !~* $1
    )`,
    `NOT (
      COALESCE(o.title, '') ~* $3
      AND COALESCE(o.title, '') !~* $1
    )`,
    `(
      (COALESCE(o.title, '') || ' ' || COALESCE(o.description, '')) ~* $1
      OR EXISTS (
        SELECT 1 FROM offer_clothing_categories occ_chk WHERE occ_chk.offer_id = o.id
      )
      OR (
        (COALESCE(o.brand_name, '') || ' ' || COALESCE(o.store_name, '')) ~* $2
        AND (COALESCE(o.title, '') || ' ' || COALESCE(o.description, '')) !~* $3
      )
    )`,
  ];

  // Status filter
  if (intent.statuses.length > 0) {
    params.push(intent.statuses);
    whereClauses.push(`LOWER(COALESCE(o.status, 'ongoing')) = ANY($${params.length}::text[])`);
  }

  // Master Category filter (Men / Women / Kids)
  if (intent.masterCategory) {
    const catLower = intent.masterCategory.toLowerCase();
    params.push(catLower);
    const catIdx = params.length;
    params.push(`\\y${catLower}('s|s)?\\y`);
    const catRegexIdx = params.length;

    whereClauses.push(`(
      EXISTS (
        SELECT 1
        FROM offer_clothing_categories occ
        JOIN clothing_categories cc ON occ.clothing_category_id = cc.id
        WHERE occ.offer_id = o.id
          AND LOWER(COALESCE(cc.master_category, '')) = $${catIdx}
      )
      OR (COALESCE(o.title, '') || ' ' || COALESCE(o.description, '')) ~* $${catRegexIdx}
    )`);
  }

  // Subcategory filter
  if (intent.subcategoryTerm) {
    params.push(`%${intent.subcategoryTerm}%`);
    const idx = params.length;
    whereClauses.push(`(
      COALESCE(o.title, '') ILIKE $${idx}
      OR COALESCE(o.description, '') ILIKE $${idx}
      OR EXISTS (
        SELECT 1
        FROM offer_clothing_categories occ
        JOIN clothing_categories cc ON occ.clothing_category_id = cc.id
        WHERE occ.offer_id = o.id
          AND COALESCE(cc.sub_category, '') ILIKE $${idx}
      )
    )`);
  }

  // Locality filter
  if (intent.locality) {
    if (intent.locality.toLowerCase() === 'pune') {
      whereClauses.push(`(
        COALESCE(o.locality, '') ILIKE '%pune%'
        OR COALESCE(o.store_name, '') ILIKE '%pune%'
        OR COALESCE(o.channel, '') IN ('offline', 'both')
        OR EXISTS (
          SELECT 1
          FROM offer_stores os
          JOIN stores s ON os.store_id = s.id
          WHERE os.offer_id = o.id
            AND s.name NOT ILIKE '%Jaihind Mill%'
        )
      )`);
    } else {
      params.push(`%${intent.locality}%`);
      const idx = params.length;
      whereClauses.push(`(
        COALESCE(o.locality, '') ILIKE $${idx}
        OR COALESCE(o.store_name, '') ILIKE $${idx}
        OR COALESCE(o.description, '') ILIKE $${idx}
        OR EXISTS (
          SELECT 1
          FROM offer_stores os
          JOIN stores s ON os.store_id = s.id
          WHERE os.offer_id = o.id
            AND (s.name ILIKE $${idx} OR COALESCE(s.locality, '') ILIKE $${idx} OR COALESCE(s.address, '') ILIKE $${idx})
        )
      )`);
    }
  }

  // Price filter ("under ₹1,000")
  if (intent.maxPrice !== null) {
    params.push(intent.maxPrice);
    const numIdx = params.length;
    params.push(`(under|starting|at|@|from)\\s*(₹|rs\\.?|inr)?\\s*([1-9][0-9]{1,2}|${intent.maxPrice})\\y`);
    const priceRegexIdx = params.length;

    whereClauses.push(`(
      (o.min_spend IS NOT NULL AND o.min_spend > 0 AND o.min_spend <= $${numIdx})
      OR (COALESCE(o.title, '') || ' ' || COALESCE(o.description, '')) ~* $${priceRegexIdx}
    )`);
  }

  // Channel filter (offline vs online)
  if (intent.channel === 'offline') {
    whereClauses.push(`COALESCE(o.channel, '') IN ('offline', 'both')`);
  } else if (intent.channel === 'online') {
    whereClauses.push(`COALESCE(o.channel, '') IN ('online', 'both')`);
  }

  // Bank offers filter
  if (intent.bankOnly) {
    params.push(BANK_KEYWORDS_PG_REGEX);
    const bankIdx = params.length;
    whereClauses.push(`(
      (COALESCE(o.title, '') || ' ' || COALESCE(o.description, '')) ~* $${bankIdx}
      OR EXISTS (SELECT 1 FROM offer_banks ob WHERE ob.offer_id = o.id)
    )`);
  }

  // Residual brand/store keyword
  if (intent.freeKeyword) {
    params.push(`%${intent.freeKeyword}%`);
    const idx = params.length;
    whereClauses.push(`(
      COALESCE(o.title, '') ILIKE $${idx}
      OR COALESCE(o.description, '') ILIKE $${idx}
      OR COALESCE(o.brand_name, '') ILIKE $${idx}
      OR COALESCE(o.store_name, '') ILIKE $${idx}
    )`);
  }

  const sql = `
    SELECT
      o.id,
      o.title,
      o.description,
      o.discount_value,
      o.brand_name,
      o.store_name,
      o.locality,
      o.status,
      o.channel,
      o.start_date,
      o.end_date,
      COALESCE(
        to_jsonb(o)->>'source_url',
        to_jsonb(o)->>'offer_url',
        to_jsonb(o)->>'url',
        to_jsonb(o)->>'link'
      ) AS candidate_url,
      COALESCE(
        (
          SELECT STRING_AGG(DISTINCT s.name, ', ')
          FROM offer_stores os
          JOIN stores s ON os.store_id = s.id
          WHERE os.offer_id = o.id
            AND s.name NOT ILIKE '%Jaihind Mill%'
        ),
        o.store_name
      ) AS resolved_stores
    FROM offers o
    WHERE ${whereClauses.join(' AND ')}
    ORDER BY
      CASE WHEN LOWER(COALESCE(o.status, 'ongoing')) = 'ongoing' THEN 1
           WHEN LOWER(COALESCE(o.status, '')) = 'upcoming' THEN 2
           ELSE 3 END,
      o.start_date DESC NULLS LAST,
      o.id DESC
    LIMIT 6
  `;

  return prisma.$queryRawUnsafe<any[]>(sql, ...params);
}

// 6. Format Offers into Rich, Scannable WhatsApp Message Cards with Direct Links
function formatOffersReply(heading: string, rows: any[], intent: ParsedWhatsAppQuery): string {
  if (!rows || rows.length === 0) {
    const tips = [
      '• *"What\'s the deal today?"*',
      '• *"Show me men\'s clothing offers"*',
      '• *"Show me women\'s dresses on sale"*',
      '• *"Show me kids\' clothing offers"*',
      '• *"Show me offers near Pune"*',
      '• *"Show me ongoing and upcoming sales"*',
      '• Type *"Menu"* to browse all categories',
    ].join('\n');

    return (
      `😕 No active clothing offers matched that exact search right now.\n\n` +
      `Try one of these queries:\n${tips}`
    );
  }

  const lines: string[] = [
    heading,
    `_Showing ${rows.length} verified clothing deal${rows.length > 1 ? 's' : ''} from EasyShopping:_\n`,
  ];

  rows.forEach((offer, index) => {
    const brandOrStore =
      offer.brand_name ||
      offer.resolved_stores ||
      offer.store_name ||
      'Pune Clothing Retailer';

    const discountText = offer.discount_value
      ? `🏷️ *Discount:* ${offer.discount_value}`
      : '';

    const locationParts = [
      offer.resolved_stores && offer.resolved_stores !== brandOrStore ? offer.resolved_stores : null,
      offer.locality ? offer.locality : 'Pune',
    ].filter(Boolean);

    const statusBadge =
      String(offer.status || '').toLowerCase() === 'upcoming'
        ? 'Upcoming'
        : String(offer.status || '').toLowerCase() === 'annual'
          ? 'Annual Sale'
          : 'Ongoing';

    let validityText = `📅 *Status:* ${statusBadge}`;
    if (offer.end_date) {
      const endDate = new Date(offer.end_date);
      if (!Number.isNaN(endDate.getTime())) {
        const formattedEnd = endDate.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });
        validityText = `📅 *Valid till:* ${formattedEnd} (${statusBadge})`;
      }
    }

    const officialUrl = resolveOfficialOfferUrl({
      candidateUrl: offer.candidate_url,
      brandName: offer.brand_name,
      storeName: offer.resolved_stores || offer.store_name,
      title: offer.title,
    });

    const cleanSummary = String(offer.description || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 120);

    lines.push(
      `*${index + 1}. ${offer.title}*`,
      `🏬 *Brand / Store:* ${brandOrStore} (${locationParts.join(' • ')})`,
      ...(discountText ? [discountText] : []),
      ...(cleanSummary && cleanSummary.toLowerCase() !== String(offer.title || '').toLowerCase()
        ? [`📝 ${cleanSummary}${offer.description.length > 120 ? '...' : ''}`]
        : []),
      validityText,
      `🔗 *Shop / View Deal:* ${officialUrl}`,
      '',
    );
  });

  if (intent.isDealOfTheDay) {
    lines.push(
      '💡 *Tip:* Reply with *"Men\'s clothing"*, *"Women\'s dresses"*, *"Kids\' clothing"*, *"Offers near Pune"*, *"Under ₹1,000"*, or *"Menu"* to filter further.',
    );
  } else {
    lines.push('💡 Reply *"Menu"* anytime to explore more categories or search another clothing deal.');
  }

  return lines.join('\n').trim();
}

// 7. Main Bot Handler
async function handleWhatsAppInteraction(
  senderPhone: string,
  userText: string,
  selectedId: string | null,
) {
  try {
    const intent = parseWhatsAppUserIntent(userText, selectedId);

    if (intent.isMenuOnly) {
      await sendOfferCategoriesMenu(senderPhone);
      return;
    }

    let offers = await fetchMatchingClothingOffers(intent);

    if (offers.length === 0 && intent.maxPrice !== null) {
      const relaxedOffers = await fetchMatchingClothingOffers({
        ...intent,
        maxPrice: null,
      });
      if (relaxedOffers.length > 0) {
        offers = relaxedOffers.slice(0, 4);
      }
    }

    const replyText = formatOffersReply(intent.summaryHeading, offers, intent);
    await sendTextMessage(senderPhone, replyText);
  } catch (err) {
    console.error('[WhatsApp] Bot interaction error:', err);
    await sendTextMessage(
      senderPhone,
      "⚠️ We couldn't fetch the latest clothing deals right now. Please try again in a moment or reply *Menu*.",
    );
  }
}

// 8. Webhook Message Receiver (POST)
router.post('/webhook', async (req, res) => {
  try {
    const body = req.body;
    const value = body.entry?.[0]?.changes?.[0]?.value;

    if (value?.statuses) {
      return res.sendStatus(200);
    }

    const message = value?.messages?.[0];
    if (message) {
      const senderPhone = message.from;
      const userText =
        message.text?.body ||
        message.button?.text ||
        message.interactive?.button_reply?.title ||
        '';
      const selectedId =
        message.interactive?.list_reply?.id ||
        message.interactive?.button_reply?.id ||
        null;

      console.log(
        `[WhatsApp] Incoming message from ${senderPhone}: text="${userText}", selectedId="${selectedId}"`,
      );
      await handleWhatsAppInteraction(senderPhone, userText, selectedId);
    }

    res.sendStatus(200);
  } catch (error) {
    console.error('[WhatsApp] Webhook POST Error:', error);
    res.sendStatus(500);
  }
});

export default router;