const request = require('supertest');
const app = require('../app');
const {
  seedTestUsers,
  seedTestRecords,
  cleanDatabase,
  getAuthToken,
  TEST_USERS,
} = require('./helpers');

describe('Records API', () => {
  let adminToken;
  let analystToken;
  let viewerToken;
  let testUsers;
  let testRecords;

  beforeAll(async () => {
    await cleanDatabase();
    testUsers = await seedTestUsers();
    testRecords = await seedTestRecords(testUsers.admin.id);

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

  // ─── Create Record ──────────────────────────────────────

  describe('POST /records', () => {
    it('should allow admin to create a record', async () => {
      const res = await request(app)
        .post('/records')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          userId: testUsers.admin.id,
          amount: 2500,
          type: 'INCOME',
          category: 'Consulting',
          date: '2024-03-01T00:00:00.000Z',
          note: 'Consulting fee',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.amount).toBe(2500);
      expect(res.body.data.type).toBe('INCOME');
    });

    it('should reject record creation by analyst', async () => {
      const res = await request(app)
        .post('/records')
        .set('Authorization', `Bearer ${analystToken}`)
        .send({
          userId: testUsers.analyst.id,
          amount: 100,
          type: 'EXPENSE',
          category: 'Test',
          date: '2024-03-01T00:00:00.000Z',
        });

      expect(res.status).toBe(403);
    });

    it('should reject record creation by viewer', async () => {
      const res = await request(app)
        .post('/records')
        .set('Authorization', `Bearer ${viewerToken}`)
        .send({
          userId: testUsers.viewer.id,
          amount: 100,
          type: 'EXPENSE',
          category: 'Test',
          date: '2024-03-01T00:00:00.000Z',
        });

      expect(res.status).toBe(403);
    });

    it('should reject invalid record data', async () => {
      const res = await request(app)
        .post('/records')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          amount: -100,
          type: 'INVALID',
        });

      expect(res.status).toBe(400);
    });
  });

  // ─── Get Records ────────────────────────────────────────

  describe('GET /records', () => {
    it('should return paginated records for admin', async () => {
      const res = await request(app)
        .get('/records?page=1&limit=3')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeLessThanOrEqual(3);
      expect(res.body.pagination).toHaveProperty('total');
      expect(res.body.pagination).toHaveProperty('page', 1);
      expect(res.body.pagination).toHaveProperty('totalPages');
    });

    it('should return paginated records for analyst', async () => {
      const res = await request(app)
        .get('/records?page=1&limit=5')
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should deny access to viewer', async () => {
      const res = await request(app)
        .get('/records')
        .set('Authorization', `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
    });

    it('should search records by keyword', async () => {
      const res = await request(app)
        .get('/records?q=rent')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThan(0);
      const allMatch = res.body.data.every(
        (r) =>
          r.category.toLowerCase().includes('rent') ||
          r.note.toLowerCase().includes('rent'),
      );
      expect(allMatch).toBe(true);
    });

    it('should filter records by type', async () => {
      const res = await request(app)
        .get('/records?type=EXPENSE')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      const allExpense = res.body.data.every((r) => r.type === 'EXPENSE');
      expect(allExpense).toBe(true);
    });

    it('should filter records by date range', async () => {
      const res = await request(app)
        .get('/records?startDate=2024-02-01T00:00:00.000Z&endDate=2024-02-28T23:59:59.000Z')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });

  // ─── Get Single Record ─────────────────────────────────

  describe('GET /records/:id', () => {
    it('should return a single record', async () => {
      const recordId = testRecords[0].id;
      const res = await request(app)
        .get(`/records/${recordId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(recordId);
    });

    it('should return 404 for non-existent record', async () => {
      const res = await request(app)
        .get('/records/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });
  });

  // ─── Update Record ──────────────────────────────────────

  describe('PATCH /records/:id', () => {
    it('should allow admin to update a record', async () => {
      const recordId = testRecords[0].id;
      const res = await request(app)
        .patch(`/records/${recordId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ amount: 9999, note: 'Updated note' });

      expect(res.status).toBe(200);
      expect(res.body.data.amount).toBe(9999);
      expect(res.body.data.note).toBe('Updated note');
    });

    it('should reject update by analyst', async () => {
      const recordId = testRecords[0].id;
      const res = await request(app)
        .patch(`/records/${recordId}`)
        .set('Authorization', `Bearer ${analystToken}`)
        .send({ amount: 1 });

      expect(res.status).toBe(403);
    });
  });

  // ─── Delete Record ──────────────────────────────────────

  describe('DELETE /records/:id', () => {
    it('should reject deletion by analyst', async () => {
      const recordId = testRecords[1].id;
      const res = await request(app)
        .delete(`/records/${recordId}`)
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.status).toBe(403);
    });

    it('should allow admin to delete a record', async () => {
      const recordId = testRecords[1].id;
      const res = await request(app)
        .delete(`/records/${recordId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
    });
  });
});
