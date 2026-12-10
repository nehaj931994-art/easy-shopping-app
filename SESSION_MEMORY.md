# Session Memory — Easy Shopping App Migration

> **Last updated:** August 10, 2026 (Session: August 8-10, 2026)
> **Goal:** Replace all static mock data with live PostgreSQL database via Express API

---

## Project Structure

```
c:\App Building\Easy-Shopping-App\
├── easy-shopping-app-repo/
│   ├── easy-shopping-ui/          ← Main app (React + Vite + TypeScript)
│   │   ├── src/
│   │   │   ├── components/        ← Reusable UI components
│   │   │   ├── data/              ← Static data (homePageData, puneTrending, onlineMerchants)
│   │   │   │                       mockData.ts & mockOffers.ts are DEPRECATED (no longer imported)
│   │   │   ├── pages/             ← Page components
│   │   │   ├── services/          ← api.ts (API client), authService.ts
│   │   │   ├── store/             ← appStore.ts (Zustand state management)
│   │   │   └── utils/             ← intentParser, geo, formatters, etc.
│   │   ├── server/                ← Express API server
│   │   │   ├── index.ts           ← Server entry point (port 3001)
│   │   │   ├── db.ts              ← Shared Prisma client singleton
│   │   │   ├── routes/            ← API route files
│   │   │   │   ├── offers.ts      ← GET /api/offers (all filters), GET /api/offers/:id
│   │   │   │   ├── stores.ts      ← GET /api/stores, GET /api/stores/:id
│   │   │   │   ├── brands.ts      ← GET /api/brands
│   │   │   │   ├── banks.ts       ← GET /api/banks
│   │   │   │   ├── locations.ts   ← GET /api/locations
│   │   │   │   ├── clothingCategories.ts ← GET /api/clothing-categories
│   │   │   │   ├── wishlist.ts    ← GET/POST/DELETE /api/wishlist
│   │   │   │   ├── users.ts       ← POST /api/users/register, GET/POST/DELETE cards
│   │   │   │   └── saleEvents.ts  ← GET /api/sale-events
│   │   │   ├── test-db.ts         ← DB connection test script
│   │   │   ├── migrate-add-columns.ts ← Already executed migration
│   │   │   ├── run-fix.ts         ← Already executed join table fix
│   │   │   └── fix-join-tables.sql ← SQL reference
│   │   ├── prisma/
│   │   │   └── schema.prisma      ← Prisma schema (16 models)
│   │   └── .env                   ← DATABASE_URL and API_PORT
│   └── package.json
└── SESSION_MEMORY.md              ← THIS FILE
```

---

## Database (PostgreSQL 18)

- **Database:** `easy_shopping_assistance`
- **Host:** `localhost:5432`
- **User:** `postgres`
- **Password:** `Nehapost23@`
- **Connection string:** `postgresql://postgres:Nehapost23%40@localhost:5432/easy_shopping_assistance`

### 16 Tables (All Fully Modeled in Prisma)

| # | Table | Type | Notes |
|---|---|---|---|
| 1 | `banks` | Core | Bank entities (HDFC, Axis, SBI, ICICI) |
| 2 | `bank_cards` | Core | Card variants per bank |
| 3 | `brands` | Core | Fashion brands (Jaihind Retail, Westside, etc.) |
| 4 | `clothing_categories` | Core | Master + sub categories |
| 5 | `locations` | Core | City + micro-location (Pune/Viman Nagar, etc.) |
| 6 | `offers` | Core | Promotions with all metadata |
| 7 | `sale_events` | Core | Sale event windows |
| 8 | `stores` | Core | Store entities with mall details |
| 9 | `users` | Core | App users |
| 10 | `wishlists` | Core | User wishlist entries |
| 11 | `offer_bank_cards` | Join | offers ↔ bank_cards (M2M) |
| 12 | `offer_brands` | Join | offers ↔ brands (M2M) |
| 13 | `offer_clothing_categories` | Join | offers ↔ clothing_categories (M2M) |
| 14 | `offer_stores` | Join | offers ↔ stores (M2M) |
| 15 | `store_inventory` | Join | stores ↔ brands ↔ clothing_categories |
| 16 | `user_saved_cards` | Join | users ↔ bank_cards |

### Columns Added During Migration (on `offers` and `stores`)

**offers table:**
- `tier` VARCHAR(20) — upcoming / current / annual_sale
- `offer_type` VARCHAR(30) — instant_discount / flat_discount / cashback / etc.
- `channel` VARCHAR(10) — online / offline / both (with CHECK constraint)
- `exclusions` TEXT[] — array of exclusion strings (GIN indexed)
- `source` VARCHAR(50) — store_official / bank_official / etc.
- `confidence_score` DECIMAL(3,2) — 0.00 to 1.00 (with CHECK constraint)

**stores table:**
- `tags` TEXT[] — array of tag strings (GIN indexed)
- `category` VARCHAR(50) — "Apparel & Clothing"
- `mall_name` VARCHAR(255) — nullable
- `floor_number` VARCHAR(255) — nullable
- `landmark` VARCHAR(255) — nullable
- `walking_directions` VARCHAR(255) — nullable

### Performance Indexes
- `idx_offers_tier` — B-tree on `tier`
- `idx_offers_channel` — B-tree on `channel`
- `idx_offers_dates` — B-tree on `(start_date, end_date)`
- `idx_offers_exclusions` — GIN on `exclusions`
- `idx_stores_tags` — GIN on `tags`

### Join Table Fixes
All 6 join tables had `id SERIAL PRIMARY KEY` and `UNIQUE` constraints added:
- `offer_stores` — UNIQUE(offer_id, store_id)
- `offer_brands` — UNIQUE(offer_id, brand_id)
- `offer_clothing_categories` — UNIQUE(offer_id, clothing_category_id)
- `offer_bank_cards` — UNIQUE(offer_id, bank_card_id)
- `store_inventory` — UNIQUE(store_id, brand_id, clothing_category_id)
- `user_saved_cards` — UNIQUE(user_id, bank_card_id)

---

## Express API Server (Port 3001)

### How to Start
```bash
cd easy-shopping-app-repo/easy-shopping-ui
npm run dev:server
```

### All 16 Endpoints

| # | Method | Route | Purpose | Status |
|---|---|---|---|---|
| 1 | GET | `/api/health` | Health check + DB connectivity | ✅ |
| 2 | GET | `/api/offers` | Main offer feed with all filters | ✅ |
| 3 | GET | `/api/offers/:id` | Single offer detail | ✅ |
| 4 | GET | `/api/stores` | All stores (with locality/search) | ✅ |
| 5 | GET | `/api/stores/:id` | Single store detail | ✅ |
| 6 | GET | `/api/brands` | All brands (with search) | ✅ |
| 7 | GET | `/api/banks` | Banks + their card variants | ✅ |
| 8 | GET | `/api/locations` | City/micro-location pairs | ✅ |
| 9 | GET | `/api/clothing-categories` | Master/sub categories | ✅ |
| 10 | GET | `/api/wishlist/:userId` | User's wishlisted items | ✅ |
| 11 | POST | `/api/wishlist` | Add to wishlist | ✅ |
| 12 | DELETE | `/api/wishlist/:id` | Remove from wishlist | ✅ |
| 13 | POST | `/api/users/register` | Register a new user | ✅ |
| 14 | GET | `/api/users/:userId/cards` | User's saved bank cards | ✅ |
| 15 | POST | `/api/users/:userId/cards` | Save a card | ✅ |
| 16 | DELETE | `/api/users/:userId/cards/:cardId` | Remove saved card | ✅ |

### Server-side Business Logic (in `offers.ts`)
- **isBlocked()** — SQL: `WHERE title NOT ILIKE '%mill%' AND NOT ILIKE '%manufactur%'...`
- **TTL Filter** — SQL: `WHERE end_date >= NOW()`
- **Tier Sorting** — SQL: `ORDER BY CASE tier WHEN 'upcoming' THEN 0 WHEN 'current' THEN 1...`
- **Budget Filter** — SQL: `WHERE min_spend <= $budget`
- **Category/ClothingType Filter** — SQL JOIN through `offer_clothing_categories`
- **Bank Filter** — SQL JOIN through `offer_bank_cards → bank_cards → banks`
- **Brand Filter** — SQL JOIN through `offer_brands → brands`
- **Locality Filter** — SQL JOIN through `offer_stores → stores → locations`
- **Search** — SQL: `WHERE title ILIKE '%query%' OR description ILIKE '%query%'`

---

## Frontend Migration Status

### Pages Fully Converted to Live API

| Page | API Endpoints Called | Status |
|---|---|---|
| **HomePage** | `fetchPromotions(params)` + `fetchStores()` | ✅ Done |
| **TopBrandsPage** | `fetchBrands()` | ✅ Done |
| **PreferenceScreen** | `fetchStores()` + `fetchBrands()` | ✅ Done |
| **IntentDetailsScreen** | `fetchClothingCategories()` | ✅ Done |
| **OngoingPage** | `fetchPromotions({ tier: 'current' })` + `fetchStores()` + `fetchBanks()` + `fetchClothingCategories()` | ✅ Done |

### Pages Still Using Mock Data (Need Conversion)

| Page | What to Change |
|---|---|
| **UpcomingPage** | Same pattern as OngoingPage — `fetchPromotions({ tier: 'upcoming' })` |
| **AnnualSalePage** | Same pattern — `fetchPromotions({ tier: 'annual_sale' })` |
| **MyCardsPage** | Needs `fetchBanks()` + `api.getUserCards()` |
| **WishlistPage** | Needs `api.getWishlist()` + `api.addToWishlist()` + `api.removeFromWishlist()` |
| **SmartPlan** | Static config (mostly OK) |
| **EventConcierge** | Static config (mostly OK) |

### Infrastructure Files Created

| File | Purpose |
|---|---|
| `src/services/api.ts` | Centralized API client with 17 typed methods |
| `src/store/appStore.ts` | Zustand store with 6 async fetch actions + `fetchAll()` |
| `server/index.ts` | Express server with CORS, 10 route modules |
| `server/db.ts` | Shared Prisma client singleton |
| `server/routes/*` | 10 route files |

### Data Files Still Present (No Longer Imported by Converted Pages)

- `src/data/mockData.ts` — Can be deleted after full migration
- `src/data/mockOffers.ts` — Can be deleted after full migration
- `src/data/brands.ts` — Can be deleted after full migration (replaced by API)

---

## Git Backup

A git branch `backup-pre-api-migration` was created before changes began. To restore:

```bash
git checkout backup-pre-api-migration
```

---

## How to Set Up on a New Laptop

### Prerequisites
- Node.js v24+
- PostgreSQL 18 with database `easy_shopping_assistance`
- The database must have the 16 tables with data

### Steps

1. **Clone the repo:**
```bash
git clone <repo-url>
cd Easy-Shopping-App/easy-shopping-app-repo/easy-shopping-ui
```

2. **Install dependencies:**
```bash
npm install
```

3. **Set up .env file:**
```
DATABASE_URL=postgresql://postgres:Nehapost23%40@localhost:5432/easy_shopping_assistance
API_PORT=3001
```

4. **Regenerate Prisma Client (if schema changed):**
```bash
npx prisma generate
```

5. **Start the API server:**
```bash
npm run dev:server
```

6. **Start the frontend (separate terminal):**
```bash
npm run dev
```

7. **Verify:**
- API health: `curl http://localhost:3001/api/health`
- Frontend: Open `http://localhost:5173`

---

## Conversion Pattern (For Remaining Pages)

To convert any page from mock data to live API, follow this pattern:

```tsx
// 1. Remove mock imports
// import { mockStores, mockPromotions } from '../data/mockData';  ← DELETE

// 2. Add API hooks
const promotions = useAppStore((s) => s.promotions);
const stores = useAppStore((s) => s.stores);
const fetchPromotions = useAppStore((s) => s.fetchPromotions);
const fetchStores = useAppStore((s) => s.fetchStores);

// 3. Fetch on mount
useEffect(() => {
  fetchPromotions({ tier: 'upcoming' });  // or 'current', 'annual_sale'
  fetchStores();
}, [fetchPromotions, fetchStores]);

// 4. Use stores/promotions from store instead of mock data
// Replace mockStores.find(id) → stores.find(s => String(s.id) === String(id))
// Replace p.brand_name → getBrandName(p) (imported helper)
```

---

## Key Commands

```bash
# Start API server
cd easy-shopping-app-repo/easy-shopping-ui
npm run dev:server

# Start frontend
npm run dev

# Regenerate Prisma client after schema changes
npx prisma generate

# Pull DB schema into Prisma
npx prisma db pull

# Test database connection
npx tsx server/test-db.ts
```

---

## Latest Fixes (August 10, 2026 — Session 2)

### Issue: OngoingPage showed zero results

**Root Cause 1 — Database:** All 5 existing offers in the `offers` table had `tier = NULL`. The OngoingPage calls `fetchPromotions({ tier: 'current' })`, which translates to `WHERE o.tier = 'current'` — returning zero rows.

**Fix:** Ran `UPDATE offers SET tier = 'current', offer_type = 'flat_discount' WHERE tier IS NULL` via `server/fix-tier.ts`. All 5 offers now have `tier = 'current'`.

**Root Cause 2 — SQL error:** The offers API route used `SELECT DISTINCT ... ORDER BY CASE o.tier WHEN 'upcoming' THEN 0...`. PostgreSQL throws error `42P10: for SELECT DISTINCT, ORDER BY expressions must appear in select list` because the CASE expression is computed but not in the DISTINCT column list.

**Fix:** Changed `SELECT DISTINCT o.*, se.event_name` to `SELECT o.*, se.event_name ... GROUP BY o.id, se.event_name`. This achieves the same deduplication but is compatible with ORDER BY. File: `server/routes/offers.ts`, line ~172.

### Current Database State

| Table | Count | Notes |
|---|---|---|
| `offers` | 5 | All have `tier='current'`, `offer_type='flat_discount'`, `channel='offline'` |
| `stores` | 10 | 6 offline (Shoppers Stop, Westside, Jaihind Retail, Lifestyle, Pallod, Swamini Saree), 4 online (Myntra, Flipkart, Ajio, Tata CLiQ) |
| `brands` | 6 | All linked to stores |
| `offer_stores` | 5 | Each offer linked to exactly 1 store |
| `offer_bank_cards` | 0 | No bank card associations yet (needs data) |

### API Verified Working

```
GET /api/offers?tier=current  → 200 OK, 5 results with stores, brands, bank_cards arrays
GET /api/stores               → 200 OK, 10 stores
GET /api/brands               → 200 OK, 6 brands
GET /api/banks                → 200 OK, 4 banks with card variants
GET /api/health               → 200 OK, database connected
```

### New Utility Scripts Created

| Script | Purpose |
|---|---|
| `server/check-data.ts` | Inspects database: offer counts by tier, future-dated offers, store/store/bank link counts, sample data |
| `server/fix-tier.ts` | One-time fix: sets NULL tiers to 'current' |

### Running the server

```bash
cd easy-shopping-app-repo/easy-shopping-ui
npm run dev:server    # Starts Express on port 3001
npm run dev           # Starts Vite on port 5173
```

---

## TODO (Next Session)

- [ ] Convert UpcomingPage (same pattern as OngoingPage, tier='upcoming')
- [ ] Convert AnnualSalePage (tier='annual_sale')
- [ ] Convert MyCardsPage (bank cards + user cards)
- [ ] Convert WishlistPage (wishlist CRUD)
- [ ] Delete/archive mockData.ts, mockOffers.ts, brands.ts
- [ ] Test full user flow: Preference → IntentDetails → Home → Ongoing → Upcoming → Annual
- [ ] Add user registration flow to API
- [ ] Add more seed data to DB (more offers, bank card associations, clothing categories)
