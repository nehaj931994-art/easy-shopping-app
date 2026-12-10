import cron from 'node-cron';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { prisma } from '../db.ts';
import https from 'https';

const httpsAgent = new https.Agent({ rejectUnauthorized: false });

const TARGET_SOURCES = [
  {
    url: 'https://www.phoenixmarketcity.com/pune/offers',
    storeName: 'Phoenix MarketCity',
    channel: 'offline' as const,
  },
  {
    url: 'https://www.coupondunia.in/myntra',
    storeName: 'Myntra',
    channel: 'online' as const,
  },
];

interface UpcomingTargetSource {
  url: string;
  label: string;
  categoryType: 'calendar' | 'online' | 'offline';
  defaultChannel: 'online' | 'offline' | 'both';
  defaultLocality?: string;
}

// High-yield sources covering Online Stores, Pune Malls, Pune Retail Stores, Brands & Bank Partner Sales
const UPCOMING_TARGET_SOURCES: UpcomingTargetSource[] = [
  {
    url: 'https://www.grabon.in/upcoming-sales/',
    label: 'GrabOn Upcoming Sales Calendar',
    categoryType: 'calendar',
    defaultChannel: 'online',
  },
  {
    url: 'https://www.desidime.com/upcoming-sales',
    label: 'DesiDime Upcoming Sales',
    categoryType: 'calendar',
    defaultChannel: 'online',
  },
  {
    url: 'https://www.coupondunia.in/end-of-season-sale-offers',
    label: 'End of Season Sale',
    categoryType: 'calendar',
    defaultChannel: 'both',
    defaultLocality: 'Pune',
  },
  {
    url: 'https://www.phoenixmarketcity.com/pune/events',
    label: 'Phoenix MarketCity',
    categoryType: 'offline',
    defaultChannel: 'offline',
    defaultLocality: 'Viman Nagar',
  },
  {
    url: 'https://www.amanoramall.com/events',
    label: 'Amanora Mall',
    categoryType: 'offline',
    defaultChannel: 'offline',
    defaultLocality: 'Hadapsar',
  },
  {
    url: 'https://www.coupondunia.in/myntra-end-of-reason-sale-offers',
    label: 'Myntra',
    categoryType: 'online',
    defaultChannel: 'online',
  },
  {
    url: 'https://www.jaihindcollections.com/',
    label: 'Jaihind Retail',
    categoryType: 'offline',
    defaultChannel: 'offline',
    defaultLocality: 'Laxmi Road',
  },
  {
    url: 'https://pallod.in/',
    label: 'Pallod',
    categoryType: 'offline',
    defaultChannel: 'offline',
    defaultLocality: 'Camp',
  },
];

// Primary Gemini 4 Hydrogen model with Flash-Lite fallback
const GEMINI_FALLBACK_MODELS = [
  'gemini-4-hydrogen',
  'gemini-3.5-flash-lite',
];

const BLOCKED_KEYWORDS = [
  'mill', 'manufactur', 'industrial', 'factory', 'plant',
  'engineering', 'textile mill', 'spinning', 'weaving',
];

const GENERIC_BRAND_NAMES = new Set([
  'multiple',
  'multiple brands',
  'top fashion brands',
  'top brands',
  'various',
  'various brands',
  'all brands',
  'leading brands',
  'popular brands',
  'selected brands',
  'fashion brands',
  'retail brand',
  'grabon upcoming sales calendar',
  'desidime upcoming sales',
  'end of season sale',
  'n/a',
  'none',
]);

const PUNE_STORE_LOCALITY_MAP: Record<string, string> = {
  'phoenix marketcity': 'Viman Nagar',
  'amanora mall': 'Hadapsar',
  'the pavillion': 'Senapati Bapat Road',
  'pavillion mall': 'Senapati Bapat Road',
  'westend mall': 'Aundh',
  'kumar pacific mall': 'Shankar Sheth Road',
  'seasons mall': 'Magarpatta',
  'jaihind': 'Laxmi Road',
  'pallod': 'Camp',
};

let isUpcomingScraperRunning = false;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function containsBlockedKeyword(value?: string | null): boolean {
  if (!value) return false;
  const lower = value.toLowerCase();
  return BLOCKED_KEYWORDS.some((kw) => lower.includes(kw));
}

function normalizeHttpUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const candidate = trimmed.startsWith('www.') ? `https://${trimmed}` : trimmed;
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function resolvePuneLocality(storeName: string, extractedLocality?: string | null, fallback?: string): string {
  if (
    extractedLocality &&
    extractedLocality.trim() &&
    extractedLocality.toLowerCase() !== 'pune' &&
    extractedLocality.toLowerCase() !== 'online web'
  ) {
    return extractedLocality.trim();
  }
  const lowerStore = storeName.toLowerCase();
  for (const [key, area] of Object.entries(PUNE_STORE_LOCALITY_MAP)) {
    if (lowerStore.includes(key)) {
      return area;
    }
  }
  return (extractedLocality || fallback || 'Pune').trim();
}

function extractIndividualBrands(rawBrandInput?: string | null): string[] {
  if (!rawBrandInput) return [];

  const parts = rawBrandInput
    .split(/,|\/|\band\b/gi)
    .map((s) => s.trim())
    .filter(Boolean);

  const cleaned = parts.filter((name) => {
    const lower = name.toLowerCase();
    if (lower.length < 2 || lower.length > 40) return false;
    if (GENERIC_BRAND_NAMES.has(lower)) return false;
    if (containsBlockedKeyword(name)) return false;
    return true;
  });

  return Array.from(new Set(cleaned));
}

function extractCandidateText(aiResponseData: any): string | null {
  const parts = aiResponseData?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return null;

  const text = parts
    .filter((p: any) => !p.thought && typeof p.text === 'string')
    .map((p: any) => p.text)
    .join('\n')
    .trim();

  return text || null;
}

async function generateWithFastFallback(prompt: string, apiKey: string, label: string): Promise<string> {
  for (const model of GEMINI_FALLBACK_MODELS) {
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const generationConfig: Record<string, any> = {
      responseMimeType: 'application/json',
    };

    if (model === 'gemini-4-hydrogen') {
      generationConfig.thinkingConfig = { thinkingLevel: 'LOW' };
    } else {
      generationConfig.temperature = 0.1;
    }

    try {
      const aiResponse = await axios.post(
        geminiUrl,
        {
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          timeout: 30000,
        }
      );

      const candidateText = extractCandidateText(aiResponse.data);
      if (candidateText) {
        console.log(`[Upcoming AI Scraper] Extracted ${label} using ${model}.`);
        return candidateText;
      }
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 429 || status === 503 || status === 404) {
        console.warn(`[Upcoming AI Scraper] ${model} unavailable (${status}) for ${label}. Switching immediately...`);
        await sleep(800);
        continue;
      }
      throw err;
    }
  }

  throw new Error(`All Gemini models unavailable for ${label}`);
}

async function cleanupExpiredUpcomingOffers(now: Date): Promise<number> {
  const expiredOffers = await prisma.offer.findMany({
    where: {
      status: 'upcoming',
      OR: [
        { start_date: { lte: now } },
        { end_date: { lte: now } },
      ],
    },
    select: { id: true },
  });

  const expiredIds = expiredOffers.map((o) => o.id);
  if (expiredIds.length === 0) {
    return 0;
  }

  const [, , , , deletedOffers] = await prisma.$transaction([
    prisma.offer_bank_cards.deleteMany({
      where: { offer_id: { in: expiredIds } },
    }),
    prisma.offer_stores.deleteMany({
      where: { offer_id: { in: expiredIds } },
    }),
    prisma.offer_brands.deleteMany({
      where: { offer_id: { in: expiredIds } },
    }),
    prisma.offer_clothing_categories.deleteMany({
      where: { offer_id: { in: expiredIds } },
    }),
    prisma.offer.deleteMany({
      where: { id: { in: expiredIds } },
    }),
  ]);

  return deletedOffers.count;
}

export function startAutomatedScraper() {
  cron.schedule('0 0 * * *', async () => {
    console.log('[Scraper] Starting autonomous REST AI deal extraction...');
    await runLiveScraper();
  });

  cron.schedule('15 0 * * *', async () => {
    console.log('[Upcoming Scraper] Starting daily autonomous upcoming sales extraction...');
    await runUpcomingSalesScraper();
  });

  setTimeout(() => {
    void ensureFreshUpcomingSalesOnStartup();
  }, 2000);
}

async function ensureFreshUpcomingSalesOnStartup() {
  try {
    const now = new Date();

    const deletedCount = await cleanupExpiredUpcomingOffers(now);

    const activeUpcomingCount = await prisma.offer.count({
      where: {
        status: 'upcoming',
        start_date: { gt: now },
        OR: [{ end_date: null }, { end_date: { gt: now } }],
      },
    });

    if (activeUpcomingCount === 0 || deletedCount > 0) {
      console.log('[Upcoming Scraper] Refreshing live upcoming sales on startup...');
      await runUpcomingSalesScraper();
    } else {
      console.log(`[Upcoming Scraper] Verified ${activeUpcomingCount} active upcoming sales in DB.`);
    }
  } catch (err: any) {
    console.error('[Upcoming Scraper] Startup freshness check failed:', err.message);
  }
}

// =============================================================================
// Ongoing Sales Scraper (Gemini 4 Hydrogen + Verified Source URL)
// =============================================================================
async function runLiveScraper() {
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) {
    console.warn('[Scraper] GEMINI_API_KEY is missing. Skipping live ongoing extraction.');
    return;
  }

  for (const target of TARGET_SOURCES) {
    await extractOffersWithGemini(target.url, target.storeName, target.channel, apiKey);
  }
  console.log('[Scraper] Daily autonomous extraction complete.');
}

async function extractOffersWithGemini(url: string, storeName: string, channel: 'online' | 'offline', apiKey: string) {
  try {
    console.log(`[AI Scraper] Fetching live page from ${storeName}...`);

    const { data: html } = await axios.get(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
      timeout: 15000,
      httpsAgent,
    });

    const $ = cheerio.load(html);
    $('script, style, noscript, iframe, img, svg, nav, footer').remove();
    const rawText = $('body').text().replace(/\s+/g, ' ').trim();
    const contextText = rawText.substring(0, 25000);

    const prompt = `
      Extract all ongoing clothing and fashion offers from the provided website text.
      Exclude any textile mills, factories, or industrial manufacturers.
      Return ONLY a raw JSON object with an array named 'offers' containing objects with these exact keys:
- title (string)
- description (string)
- discount_value (string)
- promo_code (string or null)
      If no offers are found, return {"offers": []}.

      Website Text:
      ${contextText}
    `;

    let responseText = await generateWithFastFallback(prompt, apiKey, storeName);
    responseText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();

    const parsedData = JSON.parse(responseText);
    const extractedOffers = parsedData.offers || [];
    const verifiedSourceUrl = normalizeHttpUrl(url) || url;

    let savedCount = 0;
    for (const offer of extractedOffers) {
      if (!offer.title || containsBlockedKeyword(offer.title)) continue;

      const existing = await prisma.offer.findFirst({
        where: {
          title: offer.title,
          status: 'ongoing',
        },
      });

      if (!existing) {
        const storeRecord = await prisma.store.findFirst({
          where: { name: { contains: storeName, mode: 'insensitive' } },
        });

        await prisma.offer.create({
          data: {
            title: offer.title,
            description: offer.description || 'Live offer.',
            discount_value: String(offer.discount_value || 'Sale'),
            promo_code: offer.promo_code || null,
            tier: 'current',
            status: 'ongoing',
            channel: channel,
            store_name: storeName,
            locality: channel === 'online' ? 'Online Web' : 'Pune',
            start_date: new Date(),
            end_date: new Date(Date.now() + 86400000 * 7),
            source: verifiedSourceUrl,
            offer_type: 'Discount',
            is_brand_constrained: false,
            is_bank_constrained: false,
            ...(storeRecord ? { offer_stores: { create: { store_id: storeRecord.id } } } : {}),
          },
        });
        savedCount++;
      }
    }

    console.log(`[AI Scraper] Saved ${savedCount} new offers from ${storeName} to the database.\n`);
  } catch (error: any) {
    console.error(`[AI Scraper] Failed to process ${storeName}:`, error.message);
  }
}

// =============================================================================
// Live Upcoming Sales Scraper (Gemini 4 Hydrogen + Verified Source URLs)
// =============================================================================
export async function runUpcomingSalesScraper(filterKeyword?: string) {
  if (isUpcomingScraperRunning) {
    console.log('[Upcoming Scraper] Sync already in progress. Skipping duplicate trigger.');
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) {
    console.warn('[Upcoming Scraper] GEMINI_API_KEY is missing. Skipping live extraction.');
    return;
  }

  isUpcomingScraperRunning = true;
  const startedAt = Date.now();

  try {
    const now = new Date();
    await cleanupExpiredUpcomingOffers(now);

    const sources = filterKeyword
      ? UPCOMING_TARGET_SOURCES.filter((s) =>
          s.label.toLowerCase().includes(filterKeyword.toLowerCase())
        )
      : UPCOMING_TARGET_SOURCES;

    for (let i = 0; i < sources.length; i++) {
      const target = sources[i];
      await extractUpcomingOffersWithGemini(target, apiKey);

      if (i < sources.length - 1) {
        await sleep(3000);
      }
    }

    const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
    console.log(`[Upcoming Scraper] Sync complete in ${elapsedSec}s.`);
  } finally {
    isUpcomingScraperRunning = false;
  }
}

async function extractUpcomingOffersWithGemini(target: UpcomingTargetSource, apiKey: string) {
  try {
    console.log(`[Upcoming AI Scraper] Fetching ${target.label}...`);

    const { data: html } = await axios.get(target.url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
      timeout: 12000,
      httpsAgent,
    });

    const $ = cheerio.load(html);
    $('script, style, noscript, iframe, img, svg, nav, footer').remove();
    const rawText = $('body').text().replace(/\s+/g, ' ').trim();
    const contextText = rawText.substring(0, 18000);

    const todayIso = new Date().toISOString().split('T')[0];

    const prompt = `
      Today's date is ${todayIso}.
      Extract ONLY real UPCOMING or scheduled clothing, fashion, footwear, retail store, Pune mall event, brand, or bank card partner sales/offers whose start date is STRICTLY AFTER ${todayIso}.
      Do NOT invent dummy offers. Only extract genuine upcoming sales/events with future start dates present in the page text.
      Exclude any textile mills, factories, or industrial manufacturers (including Jaihind Mill).
      For stores with physical outlets in Pune (Shoppers Stop, Lifestyle, Pantaloons, Westside, Max Fashion, H&M, Levi's, Fabindia, Jaihind Retail, Pallod, Phoenix MarketCity, Amanora Mall), set channel to "both" or "offline" and locality to the Pune area.

      Return valid JSON with key "offers" containing objects with:
- title (string)
- description (string)
- discount_value (string, e.g. "50% Off", "₹500 Off", "Up To 70% OFF")
- promo_code (string or null)
- start_date (YYYY-MM-DD, strictly after ${todayIso})
- end_date (YYYY-MM-DD, >= start_date)
- store_name (specific retail store, mall, or platform name — NOT "${target.label}")
- brand_name (comma-separated specific fashion brand names or null — NEVER "Multiple" or "Top Fashion Brands")
- locality (Pune neighborhood if offline/both in Pune, else "Online Web")
- channel ("online" | "offline" | "both")
- bank_name (e.g. "HDFC Bank", "ICICI Bank", "SBI", "Axis Bank", or null)
- card_variant (e.g. "Credit Card", "Debit Card", or null)
- master_category ("Men" | "Women" | "Kids" | "All")
- sub_category (e.g. "Shirts", "Dresses", "Kurtis & Ethnic", "Jeans", "Footwear", "Casual Wear")
- min_spend (number or null)

      If none found, return {"offers": []}.

      Website Text:
      ${contextText}
    `;

    let responseText = await generateWithFastFallback(prompt, apiKey, target.label);
    responseText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();

    let parsedData: any;
    try {
      parsedData = JSON.parse(responseText);
    } catch {
      console.warn(`[Upcoming AI Scraper] Invalid JSON skipped for ${target.label}.`);
      return;
    }

    const extractedOffers: any[] = Array.isArray(parsedData.offers) ? parsedData.offers : [];
    console.log(`[Upcoming AI Scraper] Found ${extractedOffers.length} candidate offers for ${target.label}.`);

    const now = new Date();
    const verifiedSourceUrl = normalizeHttpUrl(target.url) || target.url;
    let savedCount = 0;

    for (const offer of extractedOffers) {
      if (!offer.title || !offer.start_date) continue;

      const parsedStart = new Date(offer.start_date);
      if (isNaN(parsedStart.getTime()) || parsedStart <= now) continue;

      let parsedEnd = offer.end_date ? new Date(offer.end_date) : new Date(parsedStart.getTime() + 86400000 * 7);
      if (isNaN(parsedEnd.getTime()) || parsedEnd < parsedStart) {
        parsedEnd = new Date(parsedStart.getTime() + 86400000 * 7);
      }

      const rawStoreName = (offer.store_name || '').trim();
      const resolvedStoreName =
        rawStoreName && !GENERIC_BRAND_NAMES.has(rawStoreName.toLowerCase())
          ? rawStoreName
          : target.categoryType !== 'calendar'
            ? target.label
            : 'Retail Store';

      const individualBrands = extractIndividualBrands(offer.brand_name);
      const primaryBrandName = individualBrands[0] || null;
      const resolvedBankName = (offer.bank_name || '').trim();

      if (
        containsBlockedKeyword(offer.title) ||
        containsBlockedKeyword(resolvedStoreName) ||
        individualBrands.some((b) => containsBlockedKeyword(b))
      ) {
        continue;
      }

      const rawChannel = String(offer.channel || target.defaultChannel).toLowerCase();
      const resolvedChannel =
        rawChannel === 'online' || rawChannel === 'offline' || rawChannel === 'both'
          ? rawChannel
          : target.defaultChannel;

      const resolvedLocality =
        resolvedChannel === 'online'
          ? 'Online Web'
          : resolvePuneLocality(resolvedStoreName, offer.locality, target.defaultLocality);

      const discountStr = String(offer.discount_value || 'Upcoming Deal').trim();
      const pctMatch = discountStr.match(/(\d+(\.\d+)?)\s*%/);
      const discountPercentage = pctMatch ? Number(pctMatch[1]) : null;

      let storeRecord = await prisma.store.findFirst({
        where: { name: { contains: resolvedStoreName, mode: 'insensitive' } },
      });
      if (!storeRecord && resolvedChannel !== 'online') {
        let locationRecord = await prisma.location.findFirst({
          where: { micro_location: { contains: resolvedLocality, mode: 'insensitive' } },
        });
        if (!locationRecord) {
          locationRecord = await prisma.location.create({
            data: { city: 'Pune', micro_location: resolvedLocality },
          });
        }
        storeRecord = await prisma.store.create({
          data: {
            name: resolvedStoreName,
            store_type: 'Retail Store',
            location_id: locationRecord.id,
            category: 'Apparel & Clothing',
          },
        });
      }

      const brandRecords: { id: number; name: string | null }[] = [];
      for (const bName of individualBrands) {
        let brandRecord = await prisma.brands.findFirst({
          where: { name: { equals: bName, mode: 'insensitive' } },
        });
        if (!brandRecord) {
          brandRecord = await prisma.brands.create({
            data: { name: bName },
          });
        }
        brandRecords.push(brandRecord);
      }

      let bankCardRecordId: number | null = null;
      if (resolvedBankName) {
        let bankRecord = await prisma.banks.findFirst({
          where: { name: { contains: resolvedBankName, mode: 'insensitive' } },
        });
        if (!bankRecord) {
          bankRecord = await prisma.banks.create({
            data: { name: resolvedBankName },
          });
        }
        const cardName = (offer.card_variant || 'Credit Card').trim();
        let cardRecord = await prisma.bank_cards.findFirst({
          where: {
            bank_id: bankRecord.id,
            card_name: { equals: cardName, mode: 'insensitive' },
          },
        });
        if (!cardRecord) {
          cardRecord = await prisma.bank_cards.create({
            data: {
              bank_id: bankRecord.id,
              card_name: cardName,
              card_type: cardName.toLowerCase().includes('debit') ? 'Debit' : 'Credit',
            },
          });
        }
        bankCardRecordId = cardRecord.id;
      }

      const masterCat = ['Men', 'Women', 'Kids'].includes(offer.master_category)
        ? offer.master_category
        : 'Men';
      const subCat = (offer.sub_category || 'Casual Wear').trim();
      let categoryRecord = await prisma.clothing_categories.findFirst({
        where: {
          master_category: { equals: masterCat, mode: 'insensitive' },
          sub_category: { equals: subCat, mode: 'insensitive' },
        },
      });
      if (!categoryRecord) {
        categoryRecord = await prisma.clothing_categories.create({
          data: { master_category: masterCat, sub_category: subCat },
        });
      }

      const existing = await prisma.offer.findFirst({
        where: {
          title: offer.title,
          status: 'upcoming',
        },
      });

      if (existing) {
        await prisma.offer.update({
          where: { id: existing.id },
          data: {
            description: offer.description || existing.description,
            discount_value: discountStr,
            discount_percentage: discountPercentage,
            promo_code: offer.promo_code || null,
            start_date: parsedStart,
            end_date: parsedEnd,
            tier: 'upcoming',
            status: 'upcoming',
            channel: resolvedChannel,
            store_name: resolvedStoreName,
            brand_name: primaryBrandName,
            locality: resolvedLocality,
            source: verifiedSourceUrl,
            min_spend: offer.min_spend ? Number(offer.min_spend) : null,
            is_brand_constrained: brandRecords.length > 0,
            is_bank_constrained: Boolean(bankCardRecordId),
            is_store_constrained: Boolean(storeRecord),
          },
        });
      } else {
        await prisma.offer.create({
          data: {
            title: offer.title,
            description: offer.description || 'Upcoming live offer.',
            discount_value: discountStr,
            discount_percentage: discountPercentage,
            promo_code: offer.promo_code || null,
            min_spend: offer.min_spend ? Number(offer.min_spend) : null,
            tier: 'upcoming',
            status: 'upcoming',
            channel: resolvedChannel,
            start_date: parsedStart,
            end_date: parsedEnd,
            source: verifiedSourceUrl,
            offer_type: resolvedBankName ? 'Bank Offer' : 'Discount',
            store_name: resolvedStoreName,
            brand_name: primaryBrandName,
            locality: resolvedLocality,
            is_brand_constrained: brandRecords.length > 0,
            is_bank_constrained: Boolean(bankCardRecordId),
            is_store_constrained: Boolean(storeRecord),
            ...(storeRecord ? { offer_stores: { create: { store_id: storeRecord.id } } } : {}),
            ...(brandRecords.length > 0
              ? { offer_brands: { create: brandRecords.map((b) => ({ brand_id: b.id })) } }
              : {}),
            ...(bankCardRecordId ? { offer_bank_cards: { create: { bank_card_id: bankCardRecordId } } } : {}),
            ...(categoryRecord
              ? { offer_clothing_categories: { create: { clothing_category_id: categoryRecord.id } } }
              : {}),
          },
        });
        savedCount++;
      }
    }

    console.log(`[Upcoming AI Scraper] Saved ${savedCount} new upcoming offers from ${target.label}.`);
  } catch (error: any) {
    if (error.response) {
      console.error(`[Upcoming AI Scraper] HTTP ${error.response.status} fetching ${target.label}`);
    } else {
      console.error(`[Upcoming AI Scraper] Failed to process ${target.label}:`, error.message);
    }
  }
}

if (process.argv[1]?.toLowerCase().endsWith('dealscraper.ts')) {
  const onlyArg = process.argv.find((arg) => arg.startsWith('--only='));
  const keyword = onlyArg ? onlyArg.split('=')[1] : undefined;

  runUpcomingSalesScraper(keyword).then(() => {
    setTimeout(() => process.exit(0), 500);
  });
}