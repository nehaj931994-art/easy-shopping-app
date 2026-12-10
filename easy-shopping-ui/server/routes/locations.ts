import { Router, type Request, type Response } from 'express';
import { prisma } from '../db';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    const locations = await prisma.location.findMany({
      orderBy: [{ city: 'asc' }, { micro_location: 'asc' }],
    });
    res.json({ data: locations });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;