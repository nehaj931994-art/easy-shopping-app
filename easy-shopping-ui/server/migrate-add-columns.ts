import { prisma } from './db';

// =============================================================================
// Scalable DB Migrations — Adds columns needed by frontend to existing tables
//
// Best practices followed:
// • Native PostgreSQL types (TEXT[], DECIMAL, VARCHAR with CHECK constraints)
// • Nullable columns for backward compatibility with existing data
// • Single-table additions for mall details (no unnecessary join tables)
// • Indexes on high-traffic query columns (tier, channel, dates)
// • GIN indexes on array columns for tag search
// =============================================================================

async function main() {
  console.log('Applying scalable DB migrations...\n');

  // ── 1. offers table — tier (upcoming/current/annual_sale) ───────────────
  await run('offers.tier', `
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns
        WHERE table_name='offers' AND column_name='tier') THEN
        ALTER TABLE offers ADD COLUMN tier VARCHAR(20);
      END IF;
    END $$;
  `);

  // ── 2. offers table — offer_type (instant_discount/flat_discount/etc.) ─
  await run('offers.offer_type', `
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns
        WHERE table_name='offers' AND column_name='offer_type') THEN
        ALTER TABLE offers ADD COLUMN offer_type VARCHAR(30);
      END IF;
    END $$;
  `);

  // ── 3. offers table — channel (online/offline/both) ─────────────────────
  await run('offers.channel', `
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns
        WHERE table_name='offers' AND column_name='channel') THEN
        ALTER TABLE offers ADD COLUMN channel VARCHAR(10) DEFAULT 'offline';
        ALTER TABLE offers ADD CONSTRAINT ck_offers_channel
          CHECK (channel IN ('online','offline','both'));
      END IF;
    END $$;
  `);

  // ── 4. offers table — exclusions (array of strings) ─────────────────────
  await run('offers.exclusions', `
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns
        WHERE table_name='offers' AND column_name='exclusions') THEN
        ALTER TABLE offers ADD COLUMN exclusions TEXT[] DEFAULT '{}';
      END IF;
    END $$;
  `);

  // ── 5. offers table — source ────────────────────────────────────────────
  await run('offers.source', `
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns
        WHERE table_name='offers' AND column_name='source') THEN
        ALTER TABLE offers ADD COLUMN source VARCHAR(50) DEFAULT 'store_official';
      END IF;
    END $$;
  `);

  // ── 6. offers table — confidence_score (0.00 - 1.00) ────────────────────
  await run('offers.confidence_score', `
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns
        WHERE table_name='offers' AND column_name='confidence_score') THEN
        ALTER TABLE offers ADD COLUMN confidence_score DECIMAL(3,2) DEFAULT 0.90;
        ALTER TABLE offers ADD CONSTRAINT ck_confidence_range
          CHECK (confidence_score >= 0 AND confidence_score <= 1);
      END IF;
    END $$;
  `);

  // ── 7. stores table — tags (array of strings) ───────────────────────────
  await run('stores.tags', `
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns
        WHERE table_name='stores' AND column_name='tags') THEN
        ALTER TABLE stores ADD COLUMN tags TEXT[] DEFAULT '{}';
      END IF;
    END $$;
  `);

  // ── 8. stores table — category (nullable, all are "Apparel & Clothing") ─
  await run('stores.category', `
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns
        WHERE table_name='stores' AND column_name='category') THEN
        ALTER TABLE stores ADD COLUMN category VARCHAR(50) DEFAULT 'Apparel & Clothing';
      END IF;
    END $$;
  `);

  // ── 9. stores table — in-mall navigation details (nullable) ─────────────
  for (const col of ['mall_name','floor_number','landmark','walking_directions']) {
    await run(`stores.${col}`, `
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns
          WHERE table_name='stores' AND column_name='${col}') THEN
          ALTER TABLE stores ADD COLUMN ${col} VARCHAR(255);
        END IF;
      END $$;
    `);
  }

  // ── 10. Performance Indexes ──────────────────────────────────────────────
  await run('idx_offers_tier', `
    CREATE INDEX IF NOT EXISTS idx_offers_tier ON offers(tier);
  `);
  await run('idx_offers_channel', `
    CREATE INDEX IF NOT EXISTS idx_offers_channel ON offers(channel);
  `);
  await run('idx_offers_dates', `
    CREATE INDEX IF NOT EXISTS idx_offers_dates ON offers(start_date, end_date);
  `);
  await run('idx_offers_tags', `
    CREATE INDEX IF NOT EXISTS idx_offers_exclusions ON offers USING GIN (exclusions);
  `);
  await run('idx_stores_tags', `
    CREATE INDEX IF NOT EXISTS idx_stores_tags ON stores USING GIN (tags);
  `);

  // ── 11. Verify columns ────────────────────────────────────────────────────
  console.log('\nVerifying new columns...');
  const cols = await prisma.$queryRawUnsafe(`
    SELECT column_name, data_type, is_nullable
    FROM information_schema.columns
    WHERE table_name IN ('offers','stores')
      AND column_name IN ('tier','offer_type','channel','exclusions','source','confidence_score','tags','category','mall_name','floor_number','landmark','walking_directions')
    ORDER BY table_name, ordinal_position
  `);
  console.table(cols);

  console.log('\nAll migrations applied successfully.');
  await prisma.$disconnect();
}

async function run(label: string, sql: string) {
  try {
    await prisma.$executeRawUnsafe(sql);
    console.log(`✓ ${label}`);
  } catch (err: any) {
    console.error(`✗ ${label}:`, err.message);
  }
}

main();