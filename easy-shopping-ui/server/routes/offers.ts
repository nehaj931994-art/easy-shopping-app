import { Router, type Request, type Response } from 'express';
import { prisma } from '../db';
import { syncLiveOffersToDatabase } from '../services/liveOfferSync';

const router = Router();

function detectExplicitBankFromText(text: string): { bankName: string | null; cardVariant: string | null } {
  const lower = (text || '').toLowerCase();
  const bankPatterns: { pattern: RegExp; bankName: string; defaultCard: string }[] = [
    { pattern: /\bhdfc\b/, bankName: 'HDFC Bank', defaultCard: 'HDFC Credit / Debit Card' },
    { pattern: /\bicici\b/, bankName: 'ICICI Bank', defaultCard: 'ICICI Credit / Debit Card' },
    { pattern: /\bsbi\b/, bankName: 'SBI Card', defaultCard: 'SBI Credit Card' },
    { pattern: /\baxis\b/, bankName: 'Axis Bank', defaultCard: 'Axis Bank Credit / Debit Card' },
    { pattern: /\bkotak\b/, bankName: 'Kotak Mahindra Bank', defaultCard: 'Kotak Credit / Debit Card' },
    { pattern: /\bidfc\b/, bankName: 'IDFC FIRST Bank', defaultCard: 'IDFC FIRST Credit Card' },
    { pattern: /\bindusind\b/, bankName: 'IndusInd Bank', defaultCard: 'IndusInd Credit Card' },
    { pattern: /\bhsbc\b/, bankName: 'HSBC Bank', defaultCard: 'HSBC Credit Card' },
    { pattern: /\bamex\b|\bamerican express\b/, bankName: 'American Express', defaultCard: 'Amex Card' },
    { pattern: /\byes bank\b/, bankName: 'Yes Bank', defaultCard: 'Yes Bank Credit Card' },
    { pattern: /\bbob\b|\bbank of baroda\b/, bankName: 'Bank of Baroda', defaultCard: 'BOB Card' },
  ];

  for (const entry of bankPatterns) {
    if (entry.pattern.test(lower)) {
      let cardVariant = entry.defaultCard;
      if (lower.includes('millennia')) cardVariant = 'Millennia Credit';
      else if (lower.includes('regalia')) cardVariant = 'Regalia';
      else if (lower.includes('simplyclick')) cardVariant = 'SimplyCLICK';
      else if (lower.includes('amazon pay')) cardVariant = 'Amazon Pay';
      else if (lower.includes('flipkart')) cardVariant = 'Flipkart';
      return { bankName: entry.bankName, cardVariant };
    }
  }
  return { bankName: null, cardVariant: null };
}

// =============================================================================
// POST /api/offers/sync-live — Fetch live deals from real sources & save to DB
// =============================================================================
router.post('/sync-live', async (req: Request, res: Response) => {
  try {
    const purgeUnverified = req.body?.purgeUnverified !== false;
    const summary = await syncLiveOffersToDatabase({ purgeUnverified });
    res.json({
      success: true,
      ...summary,
      syncedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error('[offers/sync-live] Error:', err.message);
    res.status(500).json({
      success: false,
      error: 'Failed to sync live offers',
      details: err.message,
    });
  }
});

// =============================================================================
// GET /api/offers — Main offer feed strictly backed by Neon PostgreSQL rows
// =============================================================================
router.get('/', async (req: Request, res: Response) => {
  try {
    const {
      tier,
      status,
      channel,
      locality,
      search,
      category,
      clothingType,
      budget,
      bank,
      brandId,
      verifiedOnly,
      sort = 'tier',
      limit = '500',
      offset = '0',
    } = req.query;

    const nowDate = new Date();
    // 24-hour buffer prevents IST (+05:30) vs UTC timestamp mismatch from hiding today's rows
    const nowWithBuffer = new Date(nowDate.getTime() + 24 * 60 * 60 * 1000).toISOString();

    const startOfToday = new Date(nowDate);
    startOfToday.setUTCHours(0, 0, 0, 0);
    const startOfTodayIso = startOfToday.toISOString();

    // Auto-expire past-due rows
    await prisma.$executeRawUnsafe(`
      UPDATE offers
      SET status = 'expired'
      WHERE end_date IS NOT NULL
        AND end_date < '${startOfTodayIso}'
        AND COALESCE(status, '') IN ('ongoing', 'current', '')
    `);

    const conditions: string[] = [
      `o.title !~* '\\y(mill|mills|manufacturing|industrial|factory|plant|engineering|spinning|weaving)\\y'`,
      `COALESCE(o.store_name, '') !~* '\\y(mill|mills)\\y'`,
      `COALESCE(o.brand_name, '') !~* '\\y(mill|mills)\\y'`,
      `o.end_date IS NOT NULL`,
      `o.end_date >= '${startOfTodayIso}'`,
      `COALESCE(o.status, '') <> 'expired'`,
    ];

    if (verifiedOnly === 'true') {
      conditions.push(`o.source IS NOT NULL AND o.source LIKE 'http%'`);
    }

    const joins: string[] = [];
    const params: any[] = [];
    let paramIdx = 1;

    if (tier) {
      const tiers = (tier as string)
        .split(',')
        .map((t) => t.trim())
        .map((t) => (t === 'annual_sale' ? 'annual' : t));
      const placeholders = tiers.map(() => `$${paramIdx++}`);
      conditions.push(`o.tier IN (${placeholders.join(',')})`);
      params.push(...tiers);
    }

    if (status === 'upcoming') {
      conditions.push(`(o.start_date > '${nowWithBuffer}' AND o.start_date IS NOT NULL)`);
    } else if (status === 'ongoing') {
      conditions.push(
        `((o.start_date <= '${nowWithBuffer}' OR o.start_date IS NULL) AND COALESCE(o.tier, '') <> 'upcoming' AND COALESCE(o.status, '') <> 'upcoming')`,
      );
    }

    if (channel) {
      conditions.push(`(o.channel = $${paramIdx} OR o.channel = 'both')`);
      params.push(channel as string);
      paramIdx++;
    }

    if (locality) {
      joins.push(`
        LEFT JOIN offer_stores os ON os.offer_id = o.id
        LEFT JOIN stores s ON s.id = os.store_id
        LEFT JOIN locations l ON l.id = s.location_id
      `);
      const localities = (locality as string).split(',').map((l) => l.trim());
      const placeholders = localities.map(() => `$${paramIdx++}`);
      conditions.push(
        `(l.micro_location IN (${placeholders.join(',')}) OR o.locality IN (${placeholders.join(',')}))`,
      );
      params.push(...localities);
    }

    if (category) {
      joins.push(`
        LEFT JOIN offer_clothing_categories occ ON occ.offer_id = o.id
        LEFT JOIN clothing_categories cc ON cc.id = occ.clothing_category_id
      `);
      const cats = (category as string).split(',').map((c) => c.trim());
      const placeholders = cats.map(() => `$${paramIdx++}`);
      conditions.push(`LOWER(cc.master_category) IN (${placeholders.join(',')})`);
      params.push(...cats);
    }

    if (clothingType) {
      if (!joins.some((j) => j.includes('offer_clothing_categories'))) {
        joins.push(`
          LEFT JOIN offer_clothing_categories occ ON occ.offer_id = o.id
          LEFT JOIN clothing_categories cc ON cc.id = occ.clothing_category_id
        `);
      }
      const types = (clothingType as string).split(',').map((t) => t.trim());
      const typeConditions = types.map(() => `LOWER(cc.sub_category) = LOWER($${paramIdx++})`);
      conditions.push(`(${typeConditions.join(' OR ')})`);
      params.push(...types);
    }

    if (budget) {
      conditions.push(`(o.min_spend <= $${paramIdx} OR o.min_spend IS NULL)`);
      params.push(Number(budget));
      paramIdx++;
    }

    if (bank) {
      const banks = (bank as string).split(',').map((b) => b.trim());
      const ilikeChecks = banks.map((b) => {
        params.push(`%${b}%`);
        const idx = paramIdx++;
        return `(COALESCE(o.bank_name, '') ILIKE $${idx} OR o.title ILIKE $${idx} OR o.description ILIKE $${idx} OR COALESCE(o.store_name, '') ILIKE $${idx} OR COALESCE(o.source, '') ILIKE $${idx})`;
      });
      conditions.push(`(${ilikeChecks.join(' OR ')})`);
    }

    if (brandId) {
      joins.push(`
        LEFT JOIN offer_brands ob ON ob.offer_id = o.id
      `);
      const brandIds = (brandId as string).split(',').map(Number);
      const placeholders = brandIds.map(() => `$${paramIdx++}`);
      conditions.push(`ob.brand_id IN (${placeholders.join(',')})`);
      params.push(...brandIds);
    }

    if (search) {
      conditions.push(
        `(o.title ILIKE $${paramIdx} OR o.description ILIKE $${paramIdx} OR COALESCE(o.store_name, '') ILIKE $${paramIdx} OR COALESCE(o.brand_name, '') ILIKE $${paramIdx} OR COALESCE(o.bank_name, '') ILIKE $${paramIdx})`,
      );
      params.push(`%${search}%`);
      paramIdx++;
    }

    let orderClause: string;
    switch (sort) {
      case 'date':
        orderClause = status === 'upcoming' ? 'o.start_date ASC' : 'o.start_date DESC';
        break;
      case 'title':
        orderClause = 'o.title ASC';
        break;
      default:
        orderClause =
          status === 'upcoming'
            ? 'o.start_date ASC, o.id DESC'
            : `CASE WHEN o.source LIKE 'http%' THEN 0 ELSE 1 END, o.id DESC`;
    }

    const limitNum = Math.min(Number(limit), 500);
    const offsetNum = Number(offset);

    const joinStr = [...new Set(joins)].join('\n');
    const whereStr = conditions.join(' AND ');

    const [offers, countResult] = await Promise.all([
      prisma.$queryRawUnsafe(
        `
        SELECT
          o.*,
          se.event_name as sale_event_name
        FROM offers o
        LEFT JOIN sale_events se ON se.id = o.event_id
        ${joinStr}
        WHERE ${whereStr}
        GROUP BY o.id, se.event_name
        ORDER BY ${orderClause}
        LIMIT ${limitNum} OFFSET ${offsetNum}
      `,
        ...params,
      ),
      prisma.$queryRawUnsafe(
        `
        SELECT COUNT(DISTINCT o.id) as total
        FROM offers o
        ${joinStr}
        WHERE ${whereStr}
      `,
        ...params,
      ),
    ]);

    const enrichedOffers = await Promise.all(
      (offers as any[]).map(async (offer: any) => {
        const storeRows = await prisma.$queryRawUnsafe(`
          SELECT s.*, l.city, l.micro_location
          FROM offer_stores os
          JOIN stores s ON s.id = os.store_id
          LEFT JOIN locations l ON l.id = s.location_id
          WHERE os.offer_id = ${offer.id}
        `);

        const brandRows = await prisma.$queryRawUnsafe(`
          SELECT b.id, b.name
          FROM offer_brands ob
          JOIN brands b ON b.id = ob.brand_id
          WHERE ob.offer_id = ${offer.id}
        `);

        const bankRows = await prisma.$queryRawUnsafe(`
          SELECT bc.id, bc.card_name, bc.card_type, b.name as bank_name
          FROM offer_bank_cards obc
          JOIN bank_cards bc ON bc.id = obc.bank_card_id
          JOIN banks b ON b.id = bc.bank_id
          WHERE obc.offer_id = ${offer.id}
        `);

        const categoryRows = await prisma.$queryRawUnsafe(`
          SELECT cc.master_category, cc.sub_category
          FROM offer_clothing_categories occ
          JOIN clothing_categories cc ON cc.id = occ.clothing_category_id
          WHERE occ.offer_id = ${offer.id}
        `);

        const dv = String(offer.discount_value || '');

        // Inspect title, description, store_name, and source URL so bank offers always resolve
        const explicitTextBank = detectExplicitBankFromText(
          `${offer.title || ''} ${offer.description || ''} ${offer.store_name || ''} ${offer.source || ''}`,
        );
        const persistedBankName =
          offer.bank_name ||
          (bankRows as any[])[0]?.bank_name ||
          explicitTextBank.bankName ||
          null;
        const persistedCardVariant = persistedBankName
          ? offer.card_variant ||
            (bankRows as any[])[0]?.card_name ||
            explicitTextBank.cardVariant ||
            `${persistedBankName} Card`
          : null;

        return {
          id: String(offer.id),
          title: offer.title,
          description: offer.description,
          tier: offer.tier,
          status: offer.status,
          offer_type: persistedBankName ? 'bank' : offer.offer_type,
          discount_value: offer.discount_value,
          discount_percentage: (() => {
            if (!dv.includes('%')) return null;
            const parsed = parseFloat(dv.replace(/[^\d.]/g, ''));
            return Number.isFinite(parsed) ? parsed : null;
          })(),
          discount_flat: dv.startsWith('₹') ? parseFloat(dv.replace(/[^\d.]/g, '')) : null,
          min_spend: offer.min_spend ? Number(offer.min_spend) : 0,
          max_discount_amount: offer.max_discount_amount ? Number(offer.max_discount_amount) : 0,
          threshold: offer.min_spend ? Number(offer.min_spend) : 0,
          cap: offer.max_discount_amount ? Number(offer.max_discount_amount) : 0,
          promo_code: offer.promo_code,
          store_id: (storeRows as any[])[0] ? String((storeRows as any[])[0].id) : null,
          store_name: (storeRows as any[])[0]?.name || offer.store_name || null,
          locality: (storeRows as any[])[0]?.micro_location || offer.locality || null,
          brand_name: (brandRows as any[])[0]?.name || offer.brand_name || null,
          promotion_type: offer.is_brand_constrained ? 'Brand' : 'Store',
          coupon_code: offer.promo_code,
          bank_name: persistedBankName,
          card_variant: persistedCardVariant,
          is_stackable: offer.is_stackable,
          channel: offer.channel,
          exclusions: offer.exclusions || [],
          source: offer.source,
          confidence_score: offer.confidence_score ? Number(offer.confidence_score) : 0.9,
          start_date: offer.start_date ? new Date(offer.start_date).toISOString() : null,
          end_date: offer.end_date ? new Date(offer.end_date).toISOString() : null,
          sale_event: offer.sale_event_name,
          stores: (storeRows as any[]).map((s: any) => ({
            id: String(s.id),
            name: s.name,
            type: s.store_type,
            locality: s.micro_location,
            city: s.city,
            address: s.address_details,
            category: s.category,
            tags: s.tags || [],
            mall_name: s.mall_name,
            floor_number: s.floor_number,
            landmark: s.landmark,
            walking_directions: s.walking_directions,
          })),
          brands: brandRows as any[],
          bank_cards:
            (bankRows as any[]).length > 0
              ? (bankRows as any[])
              : persistedBankName
                ? [{ id: String(offer.id), bank_name: persistedBankName, card_name: persistedCardVariant, card_type: 'Credit' }]
                : [],
          clothing_categories: categoryRows as any[],
        };
      }),
    );

    res.json({
      data: enrichedOffers,
      total: Number((countResult as any[])[0]?.total || 0),
      limit: limitNum,
      offset: offsetNum,
    });
  } catch (err: any) {
    console.error('[offers] Error:', err.message);
    res.status(500).json({ error: 'Failed to fetch offers', details: err.message });
  }
});

// =============================================================================
// GET /api/annual-sales — Dedicated annual sales endpoint
// =============================================================================
router.get('/annual-sales', async (req: Request, res: Response) => {
  try {
    const category = req.query.category as string;
    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);

    const whereClause: any = {
      tier: {
        equals: 'annual',
        mode: 'insensitive',
      },
      end_date: {
        not: null,
        gte: startOfToday,
      },
    };

    if (category && category !== 'All') {
      whereClause.offer_clothing_categories = {
        some: {
          clothing_categories: {
            master_category: {
              equals: category,
              mode: 'insensitive',
            },
          },
        },
      };
    }

    const annualSales = await prisma.offer.findMany({
      where: whereClause,
      include: {
        offer_stores: { include: { stores: true } },
        offer_brands: { include: { brands: true } },
        offer_bank_cards: {
          include: {
            bank_cards: {
              include: { banks: true },
            },
          },
        },
        offer_clothing_categories: {
          include: { clothing_categories: true },
        },
      },
    });

    res.status(200).json(annualSales);
  } catch (error: any) {
    console.error('--> Prisma Query Error in annual-sales:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// GET /api/offers/:id — Single offer detail
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const offer = await prisma.offer.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        offer_stores: { include: { stores: { include: { locations: true } } } },
        offer_brands: { include: { brands: true } },
        offer_bank_cards: { include: { bank_cards: { include: { banks: true } } } },
        offer_clothing_categories: { include: { clothing_categories: true } },
        sale_events: true,
      },
    });

    if (!offer) {
      return res.status(404).json({ error: 'Offer not found' });
    }

    res.json({ data: offer });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch offer', details: err.message });
  }
});

export default router;