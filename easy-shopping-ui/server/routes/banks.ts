import { Router, type Request, type Response } from 'express';
import { prisma } from '../db';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    const banks = await prisma.banks.findMany({
      include: { bank_cards: true },
      orderBy: { name: 'asc' },
    });
    res.json({ data: banks });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;