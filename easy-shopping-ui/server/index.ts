import express, { type Request, type Response } from 'express';
import cors from 'cors';

import offersRouter from './routes/offers';
import storesRouter from './routes/stores';
import brandsRouter from './routes/brands';
import banksRouter from './routes/banks';
import locationsRouter from './routes/locations';
import clothingCategoriesRouter from './routes/clothingCategories';
import wishlistRouter from './routes/wishlist';
import usersRouter from './routes/users';
import saleEventsRouter from './routes/saleEvents';
import authRouter from './routes/auth';
import whatsappRoutes from './routes/whatsapp';
import { prisma } from './db';
import { startAutomatedScraper } from './services/dealScraper';

// ── Initialize Express ────────────────────────────────────────────────────────
const app = express();
const PORT = process.env.PORT ?? 3001;

// ── CORS Configuration ─────────────────────────────────────────────────────────
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map(url => url.trim())
  : ['http://localhost:5173', 'http://127.0.0.1:5173'];

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));
app.use(express.json());

// ── Health Check ──────────────────────────────────────────────────────────────
app.get('/api/health', async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
  } catch {
    res.status(503).json({ status: 'error', database: 'disconnected', timestamp: new Date().toISOString() });
  }
});

// ── API Routes ─────────────────────────────────────────────────────────────────
app.use('/api/offers', offersRouter);
app.use('/api/stores', storesRouter);
app.use('/api/brands', brandsRouter);
app.use('/api/banks', banksRouter);
app.use('/api/locations', locationsRouter);
app.use('/api/clothing-categories', clothingCategoriesRouter);
app.use('/api/wishlist', wishlistRouter);
app.use('/api/users', usersRouter);
app.use('/api/sale-events', saleEventsRouter);
app.use('/api/auth', authRouter);
app.use('/api/whatsapp', whatsappRoutes);

// ── Initialize Automated Cron Scraper ─────────────────────────────────────────
startAutomatedScraper();

// ── Start Server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`[server] Express API server running on http://localhost:${PORT}`);
  console.log(`[server] Health check: http://localhost:${PORT}/api/health`);
  console.log(`[server] Routes mounted:`);
  console.log(`  GET    /api/offers`);
  console.log(`  GET    /api/stores`);
  console.log(`  GET/POST /api/whatsapp/webhook`);
});

// ── Graceful Shutdown ─────────────────────────────────────────────────────────
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  console.log('[server] Prisma disconnected. Server shutting down.');
  process.exit(0);
});