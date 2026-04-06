const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Database seed script.
 * Creates sample users and financial records for development/testing.
 */
async function main() {
  console.log('🌱 Seeding database...\n');

  // ─── Clean existing data ──────────────────────────────
  await prisma.financialRecord.deleteMany();
  await prisma.user.deleteMany();

  // ─── Create Users ─────────────────────────────────────
  const adminPassword = await bcrypt.hash('admin123', 12);
  const analystPassword = await bcrypt.hash('analyst123', 12);
  const viewerPassword = await bcrypt.hash('viewer123', 12);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@finance.com',
      password: adminPassword,
      name: 'Admin User',
      role: 'ADMIN',
    },
  });
  console.log(`  ✅ Created ADMIN: ${admin.email}`);

  const analyst = await prisma.user.create({
    data: {
      email: 'analyst@finance.com',
      password: analystPassword,
      name: 'Analyst User',
      role: 'ANALYST',
    },
  });
  console.log(`  ✅ Created ANALYST: ${analyst.email}`);

  const viewer = await prisma.user.create({
    data: {
      email: 'viewer@finance.com',
      password: viewerPassword,
      name: 'Viewer User',
      role: 'VIEWER',
    },
  });
  console.log(`  ✅ Created VIEWER: ${viewer.email}`);

  // ─── Create Financial Records ─────────────────────────
  const records = [
    { userId: admin.id, amount: 8500, type: 'INCOME', category: 'Salary', date: new Date('2024-01-15'), note: 'Monthly salary - January' },
    { userId: admin.id, amount: 1200, type: 'EXPENSE', category: 'Rent', date: new Date('2024-01-01'), note: 'Monthly rent' },
    { userId: admin.id, amount: 350, type: 'EXPENSE', category: 'Food', date: new Date('2024-01-10'), note: 'Grocery shopping' },
    { userId: admin.id, amount: 150, type: 'EXPENSE', category: 'Transport', date: new Date('2024-01-12'), note: 'Monthly transit pass' },
    { userId: admin.id, amount: 2000, type: 'INCOME', category: 'Freelance', date: new Date('2024-01-20'), note: 'Web development project' },
    { userId: admin.id, amount: 8500, type: 'INCOME', category: 'Salary', date: new Date('2024-02-15'), note: 'Monthly salary - February' },
    { userId: admin.id, amount: 1200, type: 'EXPENSE', category: 'Rent', date: new Date('2024-02-01'), note: 'Monthly rent' },
    { userId: admin.id, amount: 400, type: 'EXPENSE', category: 'Food', date: new Date('2024-02-08'), note: 'Dining out and groceries' },
    { userId: admin.id, amount: 600, type: 'EXPENSE', category: 'Utilities', date: new Date('2024-02-10'), note: 'Electricity and internet' },
    { userId: admin.id, amount: 1500, type: 'INCOME', category: 'Investment', date: new Date('2024-02-25'), note: 'Stock dividends' },
    { userId: analyst.id, amount: 7000, type: 'INCOME', category: 'Salary', date: new Date('2024-03-15'), note: 'Monthly salary - March' },
    { userId: analyst.id, amount: 250, type: 'EXPENSE', category: 'Food', date: new Date('2024-03-05'), note: 'Weekly groceries' },
    { userId: analyst.id, amount: 100, type: 'EXPENSE', category: 'Entertainment', date: new Date('2024-03-08'), note: 'Movie tickets' },
  ];

  for (const record of records) {
    await prisma.financialRecord.create({ data: record });
  }
  console.log(`  ✅ Created ${records.length} financial records\n`);

  console.log('─── Seed Credentials ───────────────────────────');
  console.log('  Admin:   admin@finance.com    / admin123');
  console.log('  Analyst: analyst@finance.com  / analyst123');
  console.log('  Viewer:  viewer@finance.com   / viewer123');
  console.log('────────────────────────────────────────────────\n');
  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
