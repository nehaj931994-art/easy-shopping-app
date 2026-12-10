import { Router, type Request, type Response } from 'express';
import { prisma } from '../db';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const { search } = req.query;
    let brands;
    if (search) {
      brands = await prisma.brands.findMany({
        where: { name: { contains: search as string, mode: 'insensitive' } },
        orderBy: { name: 'asc' },
      });
    } else {
      brands = await prisma.brands.findMany({ orderBy: { name: 'asc' } });
    }
    res.json({ data: brands });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;