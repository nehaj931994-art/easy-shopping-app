import { prisma } from './db';

async function main() {
  // The id columns were already added successfully in the previous run.
  // Now we just need to add unique constraints.
  // PostgreSQL doesn't support "IF NOT EXISTS" for constraints, so we catch duplicates.

  const constraints: { name: string; table: string; constraint: string }[] = [
    { name: 'uq_offer_stores', table: 'offer_stores', constraint: 'UNIQUE (offer_id, store_id)' },
    { name: 'uq_offer_brands', table: 'offer_brands', constraint: 'UNIQUE (offer_id, brand_id)' },
    { name: 'uq_offer_clothing_categories', table: 'offer_clothing_categories', constraint: 'UNIQUE (offer_id, clothing_category_id)' },
    { name: 'uq_offer_bank_cards', table: 'offer_bank_cards', constraint: 'UNIQUE (offer_id, bank_card_id)' },
    { name: 'uq_store_inventory', table: 'store_inventory', constraint: 'UNIQUE (store_id, brand_id, clothing_category_id)' },
    { name: 'uq_user_saved_cards', table: 'user_saved_cards', constraint: 'UNIQUE (user_id, bank_card_id)' },
  ];

  for (const c of constraints) {
    try {
      await prisma.$executeRawUnsafe(`ALTER TABLE ${c.table} ADD CONSTRAINT ${c.name} ${c.constraint}`);
      console.log(`✓ ${c.name}: Created`);
    } catch (err: any) {
      if (err.message?.includes('already exists') || err.message?.includes('duplicate')) {
        console.log(`⚠ ${c.name}: Already exists`);
      } else {
        console.error(`✗ ${c.name}: ${err.message}`);
      }
    }
  }

  console.log('\nAll unique constraints applied.');
  await prisma.$disconnect();
}

main();