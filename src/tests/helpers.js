const bcrypt = require('bcryptjs');
const prisma = require('../prisma/client');

/**
 * Test helper utilities.
 * Provides seeding, cleanup, and authentication helpers for integration tests.
 */

const TEST_USERS = {
  admin: {
    email: 'admin@test.com',
    password: 'admin123',
    name: 'Test Admin',
    role: 'ADMIN',
  },
  analyst: {
    email: 'analyst@test.com',
    password: 'analyst123',
    name: 'Test Analyst',
    role: 'ANALYST',
  },
  viewer: {
    email: 'viewer@test.com',
    password: 'viewer123',
    name: 'Test Viewer',
    role: 'VIEWER',
  },
};

/**
 * Seed the database with test users and return their records.
 */
async function seedTestUsers() {
  const users = {};

  for (const [key, data] of Object.entries(TEST_USERS)) {
    const hashedPassword = await bcrypt.hash(data.password, 4); // Low rounds for test speed
    users[key] = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
        role: data.role,
      },
    });
  }

  return users;
}

/**
 * Seed financial records for testing.
 */
async function seedTestRecords(userId) {
  const records = [
    { userId, amount: 5000, type: 'INCOME', category: 'Salary', date: new Date('2024-01-15'), note: 'Monthly salary' },
    { userId, amount: 200, type: 'EXPENSE', category: 'Food', date: new Date('2024-01-16'), note: 'Groceries' },
    { userId, amount: 1000, type: 'EXPENSE', category: 'Rent', date: new Date('2024-01-01'), note: 'Monthly rent payment' },
    { userId, amount: 500, type: 'INCOME', category: 'Freelance', date: new Date('2024-02-01'), note: 'Side project' },
    { userId, amount: 150, type: 'EXPENSE', category: 'Transport', date: new Date('2024-02-05'), note: 'Uber rides' },
    { userId, amount: 3000, type: 'INCOME', category: 'Salary', date: new Date('2024-02-15'), note: 'Bonus' },
  ];

  const created = [];
  for (const record of records) {
    created.push(await prisma.financialRecord.create({ data: record }));
  }
  return created;
}

/**
 * Clean all data from the database.
 */
async function cleanDatabase() {
  await prisma.financialRecord.deleteMany();
  await prisma.user.deleteMany();
}

/**
 * Get a JWT token for a test user via login.
 */
async function getAuthToken(request, app, { email, password }) {
  const res = await request(app)
    .post('/auth/login')
    .send({ email, password });
  return res.body.data?.token;
}

module.exports = {
  TEST_USERS,
  seedTestUsers,
  seedTestRecords,
  cleanDatabase,
  getAuthToken,
};
