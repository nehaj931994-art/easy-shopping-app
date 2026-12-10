import { Router, type Request, type Response } from 'express';
import { prisma } from '../db';

const router = Router();

// GET /api/wishlist/:userId - Get all saved items with count
router.get('/:userId', async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.userId);
    
    // Get all wishlists with full offer details
    const items = await prisma.wishlists.findMany({
      where: { user_id: userId, entity_type: 'offer' },
      orderBy: { saved_date: 'desc' },
      include: {
        offer: true
      }
    });

    // Count total saved offers
    const totalCount = await prisma.wishlists.count({
      where: { user_id: userId, entity_type: 'offer' }
    });

    res.json({ 
      data: items, 
      count: totalCount,
      totalOffers: items.length
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/wishlist/toggle - Toggle save status for an offer
router.post('/toggle', async (req: Request, res: Response) => {
  try {
    const { userId, offerId } = req.body;

    if (!userId || !offerId) {
      return res.status(400).json({ error: 'userId and offerId are required' });
    }

    // Check if already saved
    const existing = await prisma.wishlists.findFirst({
      where: {
        user_id: Number(userId),
        entity_id: Number(offerId),
        entity_type: 'offer'
      }
    });

    if (existing) {
      // Remove from wishlist
      await prisma.wishlists.delete({
        where: { id: existing.id }
      });
      res.json({ 
        success: true, 
        action: 'removed',
        count: 0 // Will be recalculated by frontend
      });
    } else {
      // Add to wishlist
      const item = await prisma.wishlists.create({
        data: { 
          user_id: Number(userId), 
          entity_type: 'offer', 
          entity_id: Number(offerId), 
          saved_date: new Date() 
        }
      });
      res.status(201).json({ 
        success: true, 
        action: 'added',
        data: item
      });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/wishlist (legacy) - Add to wishlist
router.post('/', async (req: Request, res: Response) => {
  try {
    const { userId, entityType, entityId } = req.body;
    const item = await prisma.wishlists.create({
      data: { user_id: userId, entity_type: entityType, entity_id: entityId, saved_date: new Date() },
    });
    res.status(201).json({ data: item });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/wishlist/:id (legacy) - Remove from wishlist
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    await prisma.wishlists.delete({ where: { id: Number(req.params.id) } });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;