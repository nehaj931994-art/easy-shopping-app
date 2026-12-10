import { Router, type Request, type Response } from 'express';
import { prisma } from '../db';

const router = Router();

// GET /api/stores — All stores with optional locality/search filter
router.get('/', async (req: Request, res: Response) => {
  try {
    const { locality, search, type, limit = '100' } = req.query;

    const conditions: string[] = [];
    const params: any[] = [];
    let paramIdx = 1;

    if (locality) {
      conditions.push(`l.micro_location = $${paramIdx++}`);
      params.push(locality as string);
    }
    if (search) {
      conditions.push(`(s.name ILIKE $${paramIdx} OR s.address_details ILIKE $${paramIdx})`);
      params.push(`%${search}%`);
      paramIdx++;
    }
    if (type) {
      conditions.push(`s.store_type = $${paramIdx++}`);
      params.push(type as string);
    }

    const whereStr = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const rows = await prisma.$queryRawUnsafe(`
      SELECT s.id, s.name, s.store_type, s.address_details, s.tags, s.category,
             s.mall_name, s.floor_number, s.landmark, s.walking_directions,
             l.city, l.micro_location as locality
      FROM stores s
      LEFT JOIN locations l ON l.id = s.location_id
      ${whereStr}
      ORDER BY s.name
      LIMIT ${Math.min(Number(limit), 500)}
    `, ...params);

    // Normalize DB columns to the frontend ApiStore contract
    // (type, address, string id) so cards render correctly.
    const stores = (rows as any[]).map((s) => ({
      id: String(s.id),
      name: s.name,
      type: s.store_type ?? '',
      locality: s.locality ?? '',
      category: s.category ?? 'Apparel & Clothing',
      tags: s.tags ?? [],
      address: s.address_details ?? '',
      mall_name: s.mall_name,
      floor_number: s.floor_number,
      landmark: s.landmark,
      walking_directions: s.walking_directions,
      city: s.city ?? 'Pune',
    }));

    res.json({ data: stores });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/stores/:id — Single store detail
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const store = await prisma.store.findUnique({
      where: { id: Number(req.params.id) },
      include: { locations: true },
    });
    if (!store) return res.status(404).json({ error: 'Store not found' });
    res.json({
      data: {
        id: String(store.id),
        name: store.name,
        type: store.store_type ?? '',
        locality: store.locations?.micro_location ?? '',
        category: store.category ?? 'Apparel & Clothing',
        tags: store.tags ?? [],
        address: store.address_details ?? '',
        mall_name: store.mall_name,
        floor_number: store.floor_number,
        landmark: store.landmark,
        walking_directions: store.walking_directions,
        city: store.locations?.city ?? 'Pune',
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;