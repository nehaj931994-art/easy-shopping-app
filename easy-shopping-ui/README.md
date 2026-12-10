# Easy Shopping App

A comprehensive shopping assistant application that helps users find the best deals, track savings, and plan their purchases.

## Architecture

This is a monorepo application with three main components:

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Prisma ORM

## Local Development

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- npm or yarn

### Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   # Create a .env file in the root directory
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/easy_shopping_assistance"
   FRONTEND_URL="http://localhost:5173,http://127.0.0.1:5173"
   ```

3. **Run Prisma migrations**
   ```bash
   npm run prisma:migrate
   ```

4. **Start the development servers**

   **Option A: Run frontend and backend together (recommended)**
   ```bash
   # Terminal 1: Start backend server
   npm run dev:server
   
   # Terminal 2: Start Vite dev server
   npm run dev
   ```

   **Option B: Use separate terminals**
   ```bash
   # Terminal 1: Backend on port 3001
   npm run dev:server
   
   # Terminal 2: Frontend on port 5173
   npm run dev
   ```

## Production Deployment

### Three-Part Deployment Strategy

This app is designed for a three-part deployment:

| Component | Service | Configuration |
|-----------|---------|---------------|
| Frontend | Vercel | Auto-deploys from Git |
| Backend | Render | Web Service with PostgreSQL |
| Database | Neon | Serverless PostgreSQL |

#### Frontend (Vercel)

1. Push code to GitHub
2. Import project to [Vercel](https://vercel.com)
3. Set environment variable:
   ```
   VITE_API_URL=https://your-render-backend.onrender.com/api
   ```
4. Deploy!

#### Backend (Render)

1. Create new Web Service on [Render](https://render.com)
2. Connect your GitHub repository
3. Set environment variables:
   ```
   NODE_VERSION=18
   DATABASE_URL=your-neon-database-url
   FRONTEND_URL=https://your-vercel-app.vercel.app
   ```
4. Set Build Command:
   ```
   npm install && npm run prisma:generate && npm run build
   ```
5. Set Start Command:
   ```
   npm run prisma:migrate && npm start
   ```

#### Database (Neon)

1. Create new project on [Neon](https://neon.tech)
2. Copy the connection string
3. Add to Render environment variables as `DATABASE_URL`
4. Run `npm run prisma:migrate` on first deploy

### Single-Command Deploy

If you prefer to deploy everything with one command, use the included `render.yaml`:

```bash
render deploy --config render.yaml
```

## Prisma Commands

```bash
# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Run migrations in production (for Render)
npm run prisma:migrate

# Open Prisma Studio (database browser)
npx prisma studio

# Create a new migration
npx prisma migrate dev --name migration_name
```

## API Documentation

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/offers` | Get all offers with filters |
| GET | `/api/offers/:id` | Get single offer |
| GET | `/api/stores` | Get all stores |
| GET | `/api/stores/:id` | Get single store |
| GET | `/api/brands` | Get all brands |
| GET | `/api/banks` | Get all banks |
| GET | `/api/locations` | Get all locations |
| GET | `/api/clothing-categories` | Get all clothing categories |
| GET | `/api/wishlist/:userId` | Get user wishlist |
| POST | `/api/wishlist` | Add to wishlist |
| DELETE | `/api/wishlist/:id` | Remove from wishlist |
| POST | `/api/users/register` | Register new user |
| GET | `/api/users/:userId/cards` | Get user cards |
| POST | `/api/users/:userId/cards` | Add user card |
| DELETE | `/api/users/:userId/cards/:cardId` | Remove user card |
| GET | `/api/sale-events` | Get all sale events |

### Query Parameters for Offers

| Parameter | Description | Example |
|-----------|-------------|---------|
| tier | Offer tier: upcoming, current, annual_sale | `tier=current,upcoming` |
| status | Filter by status: ongoing | `status=ongoing` |
| channel | Filter by channel: offline, online | `channel=offline` |
| locality | Filter by micro-location | `locality=Pune` |
| search | Full-text search | `search=brand` |
| category | Filter by category | `category=men,women` |
| budget | Filter by max budget | `budget=1000` |
| bank | Filter by bank | `bank=HDFC,SBI` |
| brandId | Filter by brand | `brandId=1` |
| sort | Sort by: tier, date, title | `sort=tier` |
| limit | Page size | `limit=20` |
| offset | Pagination offset | `offset=0` |

## Project Structure

```
easy-shopping-ui/
├── server/              # Express backend
│   ├── routes/         # API route handlers
│   ├── db.ts          # Prisma client setup
│   └── index.ts       # Main server file
├── src/               # React frontend
│   ├── components/    # React components
│   ├── pages/         # Page components
│   ├── services/      # API and services
│   ├── store/         # Zustand store
│   └── main.tsx       # App entry point
├── prisma/           # Prisma schema and migrations
├── .env              # Environment variables
└── render.yaml       # Render deployment config
```

## License

ISC