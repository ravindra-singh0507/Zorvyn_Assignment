const request = require('supertest');
const app = require('../app');
const {
  seedTestUsers,
  seedTestRecords,
  cleanDatabase,
  getAuthToken,
  TEST_USERS,
} = require('./helpers');

describe('Dashboard API', () => {
  let adminToken;
  let analystToken;
  let viewerToken;

  beforeAll(async () => {
    await cleanDatabase();
    const testUsers = await seedTestUsers();
    await seedTestRecords(testUsers.admin.id);

    adminToken = await getAuthToken(request, app, {
      email: TEST_USERS.admin.email,
      password: TEST_USERS.admin.password,
    });

    analystToken = await getAuthToken(request, app, {
      email: TEST_USERS.analyst.email,
      password: TEST_USERS.analyst.password,
    });

    viewerToken = await getAuthToken(request, app, {
      email: TEST_USERS.viewer.email,
      password: TEST_USERS.viewer.password,
    });
  });

  afterAll(async () => {
    await cleanDatabase();
  });

  // ─── Summary ────────────────────────────────────────────

  describe('GET /dashboard/summary', () => {
    it('should return financial summary for admin', async () => {
      const res = await request(app)
        .get('/dashboard/summary')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('totalIncome');
      expect(res.body.data).toHaveProperty('totalExpenses');
      expect(res.body.data).toHaveProperty('netBalance');
      expect(res.body.data.totalIncome).toBeGreaterThan(0);
      expect(res.body.data.totalExpenses).toBeGreaterThan(0);
      expect(res.body.data.netBalance).toBe(
        res.body.data.totalIncome - res.body.data.totalExpenses,
      );
    });

    it('should allow viewer to access dashboard summary', async () => {
      const res = await request(app)
        .get('/dashboard/summary')
        .set('Authorization', `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty('totalIncome');
    });

    it('should allow analyst to access dashboard summary', async () => {
      const res = await request(app)
        .get('/dashboard/summary')
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.status).toBe(200);
    });

    it('should reject unauthenticated request', async () => {
      const res = await request(app).get('/dashboard/summary');

      expect(res.status).toBe(401);
    });
  });

  // ─── Category Breakdown ─────────────────────────────────

  describe('GET /dashboard/category-breakdown', () => {
    it('should return category breakdown', async () => {
      const res = await request(app)
        .get('/dashboard/category-breakdown')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.data[0]).toHaveProperty('category');
      expect(res.body.data[0]).toHaveProperty('type');
      expect(res.body.data[0]).toHaveProperty('totalAmount');
      expect(res.body.data[0]).toHaveProperty('count');
    });
  });

  // ─── Trends ─────────────────────────────────────────────

  describe('GET /dashboard/trends', () => {
    it('should return monthly trends', async () => {
      const res = await request(app)
        .get('/dashboard/trends')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.data[0]).toHaveProperty('month');
      expect(res.body.data[0]).toHaveProperty('type');
      expect(res.body.data[0]).toHaveProperty('totalAmount');
    });
  });

  // ─── Recent Records ────────────────────────────────────

  describe('GET /dashboard/recent', () => {
    it('should return last 5 records', async () => {
      const res = await request(app)
        .get('/dashboard/recent')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeLessThanOrEqual(5);
    });
  });
});
