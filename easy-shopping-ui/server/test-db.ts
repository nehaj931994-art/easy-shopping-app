import { prisma } from './db';

async function main() {
  console.log('Testing database connection...');

  try {
    const result = await prisma.$queryRaw`SELECT current_database() AS db_name, version() AS pg_version`;
    console.log('Database connected:', JSON.stringify(result));

    const tables = await prisma.$queryRaw`
      SELECT table_name FROM information_schema.tables
      WHERE table_schema = 'public' ORDER BY table_name
    `;
    console.log('Existing tables:', JSON.stringify(tables));
  } catch (err: any) {
    console.error('Connection failed:', err.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();