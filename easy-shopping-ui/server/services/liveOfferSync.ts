// =============================================================================
// server/services/liveOfferSync.ts — 100% Live Store, Brand & Bank Offer Sync
// =============================================================================

import axios from 'axios';
import * as cheerio from 'cheerio';
import https from 'https';
import { prisma } from '../db';

const httpsAgent = new https.Agent({ rejectUnauthorized: false });

export interface LiveSyncResult {
  inserted: number;
  updated: number;
  purged: number;
  bankOffersSaved: number;
  sources: string[];
}

interface LiveTargetSource {
  url: string;
  storeName: string;
  channel: 'online' | 'offline' | 'both';
  locality: string;
  isBankSource?: boolean;
  expectedBank?: string;
}

const LIVE_ONGOING_SOURCES: LiveTargetSource[] = [
  {
    url: 'https://www.grabon.in/lifestyle-coupons/',
    storeName: 'Lifestyle',
    channel: 'both',
    locality: 'Viman Nagar / Hadapsar',
  },
  {
    url: 'https://www.grabon.in/pantaloons-coupons/',
    storeName: 'Pantaloons',
    channel: 'both',
    locality: 'SB Road / Aundh',
  },
  {
    url: 'https://www.coupondunia.in/westside',
    storeName: 'Westside',
    channel: 'both',
    locality: 'FC Road / Camp',
  },
  {
    url: 'https://www.coupondunia.in/myntra',
    storeName: 'Myntra',
    channel: 'online',
    locality: 'Online',
  },
  {
    url: 'https://www.coupondunia.in/ajio',
    storeName: 'Ajio',
    channel: 'online',
    locality: 'Online',
  },
  {
    url: 'https://www.coupondunia.in/flipkart',
    storeName: 'Flipkart',
    channel: 'online',
    locality: 'Online',
  },
  {
    url: 'https://www.grabon.in/amazon-coupons/',
    storeName: 'Amazon',
    channel: 'online',
    locality: 'Online',
  },
  {
    url: 'https://www.paisabazaar.com/hdfc-bank/credit-card-offers/',
    storeName: 'HDFC Partner Stores',
    channel: 'both',
    locality: 'Pune & Online',
    isBankSource: true,
    expectedBank: 'HDFC Bank',
  },
  {
    url: 'https://www.paisabazaar.com/icici-bank/credit-card-offers/',
    storeName: 'ICICI Partner Stores',
    channel: 'both',
    locality: 'Pune & Online',
    isBankSource: true,
    expectedBank: 'ICICI Bank',
  },
  {
    url: 'https://www.paisabazaar.com/axis-bank/credit-card-offers/',
    storeName: 'Axis Partner Stores',
    channel: 'both',
    locality: 'Pune & Online',
    isBankSource: true,
    expectedBank: 'Axis Bank',
  },
  {
    url: 'https://www.cardinsider.com/hdfc-bank-credit-card-offers/',
    storeName: 'HDFC Partner Stores',
    channel: 'both',
    locality: 'Pune & Online',
    isBankSource: true,
    expectedBank: 'HDFC Bank',
  },
  {
    url: 'https://www.cardinsider.com/sbi-credit-card-offers/',
    storeName: 'SBI Partner Stores',
    channel: 'both',
    locality: 'Pune & Online',
    isBankSource: true,
    expectedBank: 'SBI Card',
  },
];

const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash'];

const BLOCKED_TERMS = [
  'mill',
  'manufactur',
  'industrial',
  'factory',
  'plant',
  'engineering',
  'spinning',
  'weaving',
  'cibil',
  'experian',
  'equifax',
  'credit score',
  'personal loan',
  'home loan',
];

let inFlightSync: any = null;

function containsBlockedTerm(text: string): boolean {
  const lower = (text || '').toLowerCase();
  return BLOCKED_TERMS.some((term) => lower.includes(term));
}

function detectExplicitBank(
  text: string,
  fallbackBank?: string,
): { bankName: string | null; cardVariant: string | null } {
  const lower = (text || '').toLowerCase();
  const rules = [
    { pattern: /\bhdfc\b/, bankName: 'HDFC Bank', defaultCard: 'HDFC Credit / Debit Card' },
    { pattern: /\bicici\b/, bankName: 'ICICI Bank', defaultCard: 'ICICI Credit / Debit Card' },
    { pattern: /\bsbi\b/, bankName: 'SBI Card', defaultCard: 'SBI Credit Card' },
    { pattern: /\baxis\b/, bankName: 'Axis Bank', defaultCard: 'Axis Credit / Debit Card' },
    { pattern: /\bkotak\b/, bankName: 'Kotak Mahindra Bank', defaultCard: 'Kotak Credit / Debit Card' },
    { pattern: /\bidfc\b/, bankName: 'IDFC FIRST Bank', defaultCard: 'IDFC FIRST Credit Card' },
    { pattern: /\bindusind\b/, bankName: 'IndusInd Bank', defaultCard: 'IndusInd Credit Card' },
    { pattern: /\bhsbc\b/, bankName: 'HSBC Bank', defaultCard: 'HSBC Credit Card' },
    { pattern: /\bamex\b|\bamerican express\b/, bankName: 'American Express', defaultCard: 'Amex Card' },
    { pattern: /\byes bank\b/, bankName: 'Yes Bank', defaultCard: 'Yes Bank Credit Card' },
  ];

  for (const rule of rules) {
    if (rule.pattern.test(lower)) {
      let variant = rule.defaultCard;
      if (lower.includes('millennia')) variant = 'Millennia Credit';
      else if (lower.includes('regalia')) variant = 'Regalia';
      else if (lower.includes('simplyclick')) variant = 'SimplyCLICK';
      else if (lower.includes('amazon pay')) variant = 'Amazon Pay';
      else if (lower.includes('flipkart')) variant = 'Flipkart';
      return { bankName: rule.bankName, cardVariant: variant };
    }
  }

  if (fallbackBank) {
    return { bankName: fallbackBank, cardVariant: `${fallbackBank} Card` };
  }
  return { bankName: null, cardVariant: null };
}

interface FetchedPage {
  target: LiveTargetSource;
  html: string;
  snippet: string;
}

async function fetchTargetPage(target: LiveTargetSource): Promise<any> {
  try {
    const { data: html } = await axios.get(target.url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-IN,en;q=0.9',
      },
      timeout: 12000,
      httpsAgent,
    });

    const $ = cheerio.load(html);
    $('script, style, noscript, iframe, img, svg, nav, footer, header').remove();
    const text = $('body').text().replace(/\s+/g, ' ').trim().slice(0, 3800);

    if (text.length < 150) {
      console.warn(`[liveOfferSync] Thin HTML skipped for ${target.url} (${text.length} chars)`);
      return null;
    }

    console.log(`[liveOfferSync] Fetched ${target.url} (${text.length} chars)`);
    const bankTag = target.expectedBank ? ` | BANK: ${target.expectedBank}` : '';
    return {
      target,
      html,
      snippet: `=== SOURCE: ${target.storeName} | URL: ${target.url} | CHANNEL: ${target.channel} | LOCALITY: ${target.locality}${bankTag} ===\n${text}`,
    };
  } catch (err: any) {
    console.warn(`[liveOfferSync] Skipped fetch for ${target.url}: ${err.message}`);
    return null;
  }
}

function extractOffersWithCheerio(pages: FetchedPage[]): any[] {
  const results: any[] = [];

  for (const page of pages) {
    const target = page.target;
    const $ = cheerio.load(page.html);
    const seen: Record<string, boolean> = {};
    let count = 0;

    $('h2, h3, h4, td, li').each((_, el) => {
      if (count >= 5) return;
      const rawTitle = $(el).text().replace(/\s+/g, ' ').trim();

      if (
        rawTitle.length < 18 ||
        rawTitle.length > 140 ||
        containsBlockedTerm(rawTitle) ||
        /faq|about|contact|terms|privacy|how to|similar|popular|expired|related|why |subscribe|cookie|login|sign up|eligibility|apply now|annual fee|joining fee|financial tools|win assured/i.test(
          rawTitle,
        )
      ) {
        return;
      }

      const hasDealSignal =
        /(\d+\s*%|₹\s*\d+|rs\.?\s*\d+|off|flat|upto|up to|bogo|buy \d|cashback|discount|instant|voucher)/i.test(
          rawTitle,
        );
      if (!hasDealSignal) return;

      const parentText = $(el).parent().text().replace(/\s+/g, ' ').trim().slice(0, 240);
      const detected = detectExplicitBank(`${rawTitle} ${parentText}`, target.expectedBank);

      if (target.isBankSource && !detected.bankName) return;

      const key = rawTitle.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      count++;

      const pctMatch = rawTitle.match(
        /(\d+\s*%\s*off|up\s*to\s*\d+\s*%|flat\s*\d+\s*%|\d+\s*%\s*instant|\d+\s*%\s*cashback)/i,
      );
      const flatMatch = rawTitle.match(/(₹\s*\d+|rs\.?\s*\d+)\s*(off|cashback|discount|voucher)/i);
      const discountValue = pctMatch
        ? pctMatch[0]
        : flatMatch
          ? flatMatch[0]
          : /bogo|buy 1 get 1/i.test(rawTitle)
            ? 'B1G1 Free'
            : 'Live Offer';

      results.push({
        title: rawTitle,
        description: parentText.length > rawTitle.length ? parentText : `${target.storeName}: ${rawTitle}`,
        brand_name: target.storeName,
        store_name: target.storeName,
        locality: target.locality,
        channel: target.channel,
        offer_type: detected.bankName ? 'bank' : flatMatch ? 'flat' : 'percentage',
        discount_value: discountValue,
        min_spend: 0,
        max_discount_amount: 0,
        bank_name: detected.bankName,
        card_variant: detected.cardVariant,
        source_url: target.url,
      });
    });
  }

  return results;
}

async function getTableColumnSpecs(tableName: string): Promise<any> {
  const rows: any[] = await prisma.$queryRawUnsafe(
    `SELECT column_name, character_maximum_length
     FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = $1`,
    tableName,
  );
  const specs: Record<string, number | null> = {};
  for (const r of rows) {
    specs[String(r.column_name)] =
      r.character_maximum_length !== null ? Number(r.character_maximum_length) : null;
  }
  return specs;
}

function fitToColumnLength(value: any, maxLen: number | null | undefined): any {
  if (typeof value !== 'string' || !maxLen || maxLen <= 0) return value;
  return value.length > maxLen ? value.slice(0, maxLen) : value;
}

async function linkOfferBankToNormalizedTables(
  offerId: number,
  bankName: string,
  cardVariant: string,
): Promise<boolean> {
  try {
    const bankCols = await getTableColumnSpecs('banks');
    const cardCols = await getTableColumnSpecs('bank_cards');
    const joinCols = await getTableColumnSpecs('offer_bank_cards');
    if (
      Object.keys(bankCols).length === 0 ||
      Object.keys(cardCols).length === 0 ||
      Object.keys(joinCols).length === 0
    ) {
      return false;
    }

    const bankNameCol = 'name' in bankCols ? 'name' : 'bank_name' in bankCols ? 'bank_name' : null;
    const cardNameCol = 'card_name' in cardCols ? 'card_name' : 'name' in cardCols ? 'name' : null;
    if (!bankNameCol || !cardNameCol || !('bank_id' in cardCols)) {
      return false;
    }

    const safeBankName = fitToColumnLength(bankName, bankCols[bankNameCol]);
    const safeCardName = fitToColumnLength(cardVariant, cardCols[cardNameCol]);

    const existingBanks: any[] = await prisma.$queryRawUnsafe(
      `SELECT id FROM banks WHERE LOWER("${bankNameCol}") = LOWER($1) LIMIT 1`,
      safeBankName,
    );

    let bankId: number;
    if (existingBanks.length > 0) {
      bankId = Number(existingBanks[0].id);
    } else {
      const insertedBank: any[] = await prisma.$queryRawUnsafe(
        `INSERT INTO banks ("${bankNameCol}") VALUES ($1) RETURNING id`,
        safeBankName,
      );
      bankId = Number(insertedBank[0].id);
    }

    const existingCards: any[] = await prisma.$queryRawUnsafe(
      `SELECT id FROM bank_cards WHERE bank_id = $1 AND LOWER("${cardNameCol}") = LOWER($2) LIMIT 1`,
      bankId,
      safeCardName,
    );

    let bankCardId: number;
    if (existingCards.length > 0) {
      bankCardId = Number(existingCards[0].id);
    } else if ('card_type' in cardCols) {
      const insertedCard: any[] = await prisma.$queryRawUnsafe(
        `INSERT INTO bank_cards (bank_id, "${cardNameCol}", card_type) VALUES ($1, $2, 'Credit') RETURNING id`,
        bankId,
        safeCardName,
      );
      bankCardId = Number(insertedCard[0].id);
    } else {
      const insertedCard: any[] = await prisma.$queryRawUnsafe(
        `INSERT INTO bank_cards (bank_id, "${cardNameCol}") VALUES ($1, $2) RETURNING id`,
        bankId,
        safeCardName,
      );
      bankCardId = Number(insertedCard[0].id);
    }

    await prisma.$executeRawUnsafe(
      `INSERT INTO offer_bank_cards (offer_id, bank_card_id)
       SELECT $1, $2
       WHERE NOT EXISTS (
         SELECT 1 FROM offer_bank_cards WHERE offer_id = $1 AND bank_card_id = $2
       )`,
      offerId,
      bankCardId,
    );

    return true;
  } catch (err: any) {
    console.warn(`[liveOfferSync] Normalized bank link error: ${err.message}`);
    return false;
  }
}

export async function syncLiveOffersToDatabase(options?: {
  purgeUnverified?: boolean;
}): Promise<LiveSyncResult> {
  if (inFlightSync) {
    return inFlightSync;
  }

  inFlightSync = runLiveSync(options).finally(() => {
    inFlightSync = null;
  });

  return inFlightSync;
}

async function runLiveSync(options?: { purgeUnverified?: boolean }): Promise<LiveSyncResult> {
  const fetched = await Promise.all(LIVE_ONGOING_SOURCES.map(fetchTargetPage));
  const validPages: FetchedPage[] = [];
  for (const item of fetched) {
    if (item !== null) {
      validPages.push(item);
    }
  }

  if (validPages.length === 0) {
    throw new Error('Could not reach any target offer pages (check internet connection).');
  }

  const storePages = validPages.filter((p) => !p.target.isBankSource);
  const bankPages = validPages.filter((p) => Boolean(p.target.isBankSource));

  const now = new Date();
  const todayIso = now.toISOString().split('T')[0];
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  let extracted: any[] = [];
  const apiKey = process.env.GEMINI_API_KEY;

  const extractionBatches = [
    { label: 'stores', pages: storePages, maxItems: 22 },
    { label: 'banks', pages: bankPages, maxItems: 16 },
  ];

  for (const batch of extractionBatches) {
    if (batch.pages.length === 0) continue;

    let batchExtracted: any[] = [];
    const corpus = batch.pages.map((p) => p.snippet).join('\n\n');

    if (apiKey) {
      const prompt =
        batch.label === 'banks'
          ? [
              `Today's date is ${todayIso}. Extract up to ${batch.maxItems} active credit/debit card shopping, lifestyle, dining, travel, or retail offers from the scraped bank offer pages below.`,
              'Rules:',
              '- ONLY extract real shopping/retail card offers present in the scraped text below. Do NOT extract CIBIL score checks, loan ads, or navigation links.',
              '- Use the exact BANK and URL from each SOURCE header.',
              '- Keep store_name under 35 characters and discount_value under 30 characters.',
              'Return ONLY a valid JSON array with keys: title, description, brand_name, store_name, locality, channel, offer_type ("bank"), discount_value, min_spend, max_discount_amount, bank_name, card_variant, source_url.',
              'Bank Sources:',
              corpus,
            ].join('\n')
          : [
              `Today's date is ${todayIso}. Extract up to ${batch.maxItems} currently active store & brand fashion/retail offers from the scraped webpages below.`,
              'Rules:',
              '- ONLY extract offers that explicitly appear in the provided webpage text.',
              '- If an offer explicitly mentions HDFC, ICICI, SBI, Axis, or Kotak cards, set bank_name to that bank; otherwise set bank_name to null.',
              '- Strictly exclude textile mills, factories, or industrial manufacturers (including Jaihind Mill).',
              '- Keep discount_value under 30 characters.',
              'Return ONLY a valid JSON array with keys: title, description, brand_name, store_name, locality, channel, offer_type, discount_value, min_spend, max_discount_amount, bank_name, card_variant, source_url.',
              'Store Sources:',
              corpus,
            ].join('\n');

      for (const model of GEMINI_MODELS) {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

        try {
          const res = await axios.post(
            endpoint,
            {
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              generationConfig: {
                responseMimeType: 'application/json',
                temperature: 0.1,
              },
            },
            {
              headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey,
              },
              timeout: 28000,
            },
          );

          const parts = res.data?.candidates?.[0]?.content?.parts || [];
          const rawText = parts
            .filter((p: any) => !p.thought && typeof p.text === 'string')
            .map((p: any) => p.text)
            .join('\n')
            .trim();

          const jsonMatch = rawText.match(/\[[\s\S]*\]/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            if (Array.isArray(parsed) && parsed.length > 0) {
              batchExtracted = parsed;
              console.log(
                `[liveOfferSync] Extracted ${batchExtracted.length} ${batch.label} offers using ${model}.`,
              );
              break;
            }
          }
        } catch (err: any) {
          const status = err?.response?.status;
          console.warn(
            `[liveOfferSync] ${model} (${batch.label}) unavailable (${status || err.message})...`,
          );
        }
      }
    }

    if (batchExtracted.length === 0) {
      batchExtracted = extractOffersWithCheerio(batch.pages);
      console.log(
        `[liveOfferSync] Extracted ${batchExtracted.length} ${batch.label} offers via HTML parser.`,
      );
    }

    extracted.push(...batchExtracted);
  }

  if (extracted.length === 0) {
    throw new Error('No live offers found on target pages.');
  }

  const colSpecs = await getTableColumnSpecs('offers');

  let purged = 0;
  if (options?.purgeUnverified) {
    const expiredCount = await prisma.$executeRawUnsafe(`
      UPDATE offers
      SET status = 'expired'
      WHERE COALESCE(tier, '') <> 'annual'
        AND COALESCE(tier, '') <> 'upcoming'
        AND (source IS NULL OR source !~* '^https?://')
    `);
    purged = Number(expiredCount || 0);
  }

  let inserted = 0;
  let updated = 0;
  let bankOffersSaved = 0;
  const usedSources: string[] = [];

  for (const offer of extracted) {
    if (!offer?.title || containsBlockedTerm(offer.title) || containsBlockedTerm(offer.brand_name)) {
      continue;
    }

    const matchedTarget =
      LIVE_ONGOING_SOURCES.find(
        (s) =>
          s.url === String(offer.source_url || '').trim() ||
          s.storeName.toLowerCase() === String(offer.store_name || '').toLowerCase(),
      ) || LIVE_ONGOING_SOURCES[0];

    const sourceUrl =
      typeof offer.source_url === 'string' && offer.source_url.startsWith('http')
        ? offer.source_url.trim()
        : matchedTarget.url;
    if (!usedSources.includes(sourceUrl)) {
      usedSources.push(sourceUrl);
    }

    const storeName = offer.store_name || matchedTarget.storeName;
    const brandName = offer.brand_name || storeName;
    const locality = offer.locality || matchedTarget.locality;
    const channel = ['online', 'offline', 'both'].includes(offer.channel)
      ? offer.channel
      : matchedTarget.channel;

    const textBankCheck = detectExplicitBank(
      `${offer.title} ${offer.description || ''} ${offer.bank_name || ''}`,
      matchedTarget.expectedBank,
    );
    const verifiedBankName =
      (offer.bank_name && String(offer.bank_name).toLowerCase() !== 'null'
        ? String(offer.bank_name).trim()
        : null) || textBankCheck.bankName;

    const verifiedCardVariant = verifiedBankName
      ? (offer.card_variant && String(offer.card_variant).toLowerCase() !== 'null'
          ? String(offer.card_variant).trim()
          : textBankCheck.cardVariant || `${verifiedBankName} Card`)
      : null;

    const candidateFields: Record<string, any> = {
      title: String(offer.title),
      description: String(offer.description || offer.title),
      tier: 'current',
      status: 'ongoing',
      offer_type: verifiedBankName ? 'bank' : String(offer.offer_type || 'percentage'),
      discount_value: String(offer.discount_value || 'Live Offer'),
      min_spend: Number(offer.min_spend ?? 0),
      max_discount_amount: Number(offer.max_discount_amount ?? 0),
      brand_name: String(brandName),
      store_name: String(storeName),
      locality: String(locality),
      channel: String(channel),
      bank_name: verifiedBankName,
      card_variant: verifiedCardVariant,
      source: sourceUrl,
      confidence_score: 0.95,
      start_date: now,
      end_date: endOfMonth,
    };

    const validEntries: any[] = [];
    for (const [col, val] of Object.entries(candidateFields)) {
      if (col in colSpecs) {
        validEntries.push([col, fitToColumnLength(val, colSpecs[col])]);
      }
    }

    if (validEntries.length === 0) continue;

    const safeTitle = fitToColumnLength(String(offer.title), colSpecs['title']);

    try {
      const existing: any[] = await prisma.$queryRawUnsafe(
        `SELECT id FROM offers WHERE LOWER(title) = LOWER($1) AND COALESCE(source, '') = $2 LIMIT 1`,
        safeTitle,
        sourceUrl,
      );

      let savedOfferId: number;
      if (existing.length > 0) {
        savedOfferId = Number(existing[0].id);
        const setClauses = validEntries.map(([col], idx) => `"${col}" = $${idx + 1}`).join(', ');
        const values = validEntries.map(([, val]) => val);
        await prisma.$executeRawUnsafe(
          `UPDATE offers SET ${setClauses} WHERE id = $${values.length + 1}`,
          ...values,
          savedOfferId,
        );
        updated++;
      } else {
        const colsSql = validEntries.map(([col]) => `"${col}"`).join(', ');
        const placeholdersSql = validEntries.map((_, idx) => `$${idx + 1}`).join(', ');
        const values = validEntries.map(([, val]) => val);
        const insertedRows: any[] = await prisma.$queryRawUnsafe(
          `INSERT INTO offers (${colsSql}) VALUES (${placeholdersSql}) RETURNING id`,
          ...values,
        );
        savedOfferId = Number(insertedRows[0].id);
        inserted++;
      }

      if (verifiedBankName && verifiedCardVariant && savedOfferId) {
        await linkOfferBankToNormalizedTables(savedOfferId, verifiedBankName, verifiedCardVariant);
        bankOffersSaved++;
      }
    } catch (dbErr: any) {
      console.error(`[liveOfferSync] DB write error for "${safeTitle}":`, dbErr.message);
    }
  }

  console.log(
    `[liveOfferSync] Saved to Neon DB -> inserted: ${inserted}, updated: ${updated}, bankOffersSaved: ${bankOffersSaved}`,
  );

  return {
    inserted,
    updated,
    purged,
    bankOffersSaved,
    sources: usedSources,
  };
}

