const request = require('supertest');
const app = require('../index');
const { seedUsers } = require('./helpers');

describe('Role-Based Access Control Tests', () => {
  test('Admin allowed on all routes including audit-logs', async () => {
    const { adminToken } = await seedUsers();

    const stats = await request(app)
      .get('/api/reports/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(stats.statusCode).toBe(200);

    const audit = await request(app)
      .get('/api/reports/audit-logs')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(audit.statusCode).toBe(200);
  });

  test('Manager allowed on management & reports, denied on audit-logs', async () => {
    const { managerToken } = await seedUsers();

    const cat = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ name: 'Beverages' });
    expect(cat.statusCode).toBe(201);

    const sup = await request(app)
      .post('/api/suppliers')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ name: 'Global Supply', phone: '0771234567' });
    expect(sup.statusCode).toBe(201);

    const sales = await request(app)
      .get('/api/sales')
      .set('Authorization', `Bearer ${managerToken}`);
    expect(sales.statusCode).toBe(200);

    const reports = await request(app)
      .get('/api/reports/stats')
      .set('Authorization', `Bearer ${managerToken}`);
    expect(reports.statusCode).toBe(200);

    const audit = await request(app)
      .get('/api/reports/audit-logs')
      .set('Authorization', `Bearer ${managerToken}`);
    expect(audit.statusCode).toBe(403);
  });

  test('Cashier gets 403 on admin/manager-only routes', async () => {
    const { cashierToken } = await seedUsers();

    const cat = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${cashierToken}`)
      .send({ name: 'Denied' });
    expect(cat.statusCode).toBe(403);

    const sup = await request(app)
      .post('/api/suppliers')
      .set('Authorization', `Bearer ${cashierToken}`)
      .send({ name: 'Denied' });
    expect(sup.statusCode).toBe(403);

    const sales = await request(app)
      .get('/api/sales')
      .set('Authorization', `Bearer ${cashierToken}`);
    expect(sales.statusCode).toBe(403);

    const reports = await request(app)
      .get('/api/reports/stats')
      .set('Authorization', `Bearer ${cashierToken}`);
    expect(reports.statusCode).toBe(403);

    const audit = await request(app)
      .get('/api/reports/audit-logs')
      .set('Authorization', `Bearer ${cashierToken}`);
    expect(audit.statusCode).toBe(403);
  });
});
