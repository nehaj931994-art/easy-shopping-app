import { Router, type Request, type Response } from 'express';
import { prisma } from '../db';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    const categories = await prisma.clothing_categories.findMany({
      orderBy: [{ master_category: 'asc' }, { sub_category: 'asc' }],
    });
    res.json({ data: categories });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;