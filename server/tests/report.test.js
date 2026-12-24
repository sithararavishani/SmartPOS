const request = require('supertest');
const app = require('../index');
const { seedUsers } = require('./helpers');

describe('Report API Tests', () => {
  test('Returns stats, sales periods, cashier summary, top products, low stock, and profit reports', async () => {
    const { adminToken, managerToken, cashierToken } = await seedUsers();

    const catRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Accessories' });

    const prodRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Headset',
        sku: 'HS-1',
        price: 100,
        costPrice: 60,
        stock: 5,
        minStock: 4,
        category: catRes.body._id,
      });

    await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${cashierToken}`)
      .send({
        items: [{ product: prodRes.body._id, quantity: 2, price: 100 }],
      });

    const stats = await request(app)
      .get('/api/reports/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(stats.statusCode).toBe(200);
    expect(stats.body.totalSales).toBe(200);

    for (const period of ['daily', 'weekly', 'monthly']) {
      const salesRep = await request(app)
        .get(`/api/reports/sales?period=${period}`)
        .set('Authorization', `Bearer ${managerToken}`);
      expect(salesRep.statusCode).toBe(200);
      expect(salesRep.body.totalSales).toBe(200);
    }

    const cashierSum = await request(app)
      .get('/api/reports/cashier-summary')
      .set('Authorization', `Bearer ${managerToken}`);
    expect(cashierSum.statusCode).toBe(200);
    expect(cashierSum.body.length).toBe(1);

    const topProd = await request(app)
      .get('/api/reports/top-products')
      .set('Authorization', `Bearer ${managerToken}`);
    expect(topProd.statusCode).toBe(200);
    expect(topProd.body.length).toBe(1);

    const lowStock = await request(app)
      .get('/api/reports/low-stock')
      .set('Authorization', `Bearer ${managerToken}`);
    expect(lowStock.statusCode).toBe(200);
    expect(lowStock.body.length).toBe(1);

    const profit = await request(app)
      .get('/api/reports/profit?period=monthly')
      .set('Authorization', `Bearer ${managerToken}`);
    expect(profit.statusCode).toBe(200);
    expect(profit.body.profit).toBe(80);

    const profitByProd = await request(app)
      .get('/api/reports/profit-by-product')
      .set('Authorization', `Bearer ${managerToken}`);
    expect(profitByProd.statusCode).toBe(200);
    expect(profitByProd.body.length).toBe(1);

    const profitByCat = await request(app)
      .get('/api/reports/profit-by-category')
      .set('Authorization', `Bearer ${managerToken}`);
    expect(profitByCat.statusCode).toBe(200);
    expect(profitByCat.body.length).toBe(1);

    const auditAdmin = await request(app)
      .get('/api/reports/audit-logs')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(auditAdmin.statusCode).toBe(200);

    const auditManager = await request(app)
      .get('/api/reports/audit-logs')
      .set('Authorization', `Bearer ${managerToken}`);
    expect(auditManager.statusCode).toBe(403);

    const auditCashier = await request(app)
      .get('/api/reports/audit-logs')
      .set('Authorization', `Bearer ${cashierToken}`);
    expect(auditCashier.statusCode).toBe(403);
  });
});
