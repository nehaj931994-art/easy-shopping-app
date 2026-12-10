import { Router, type Request, type Response } from 'express';
import { prisma } from '../db';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    const events = await prisma.sale_events.findMany({
      include: { offers: true },
      orderBy: { start_date: 'asc' },
    });
    res.json({ data: events });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;