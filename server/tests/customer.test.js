const request = require('supertest');
const app = require('../index');
const { seedUsers } = require('./helpers');

describe('Customer API Tests', () => {
  test('Customer CRUD by admin/manager and cashier permissions', async () => {
    const { adminToken, managerToken, cashierToken } = await seedUsers();

    const createRes = await request(app)
      .post('/api/customers')
      .set('Authorization', `Bearer ${cashierToken}`)
      .send({
        name: 'John Doe',
        phone: '0771234567',
        email: 'john@example.com',
      });
    expect(createRes.statusCode).toBe(201);
    const customerId = createRes.body._id;

    const updateRes = await request(app)
      .put(`/api/customers/${customerId}`)
      .set('Authorization', `Bearer ${cashierToken}`)
      .send({ phone: '0777654321' });
    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.phone).toBe('0777654321');

    const cashierDel = await request(app)
      .delete(`/api/customers/${customerId}`)
      .set('Authorization', `Bearer ${cashierToken}`);
    expect(cashierDel.statusCode).toBe(403);

    const catRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Stationery' });

    const prodRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Pen',
        sku: 'PEN-1',
        price: 5,
        costPrice: 2,
        stock: 50,
        minStock: 5,
        category: catRes.body._id,
      });

    await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${cashierToken}`)
      .send({
        customer: customerId,
        items: [{ product: prodRes.body._id, quantity: 2, price: 5 }],
      });

    const salesRes = await request(app)
      .get(`/api/customers/${customerId}/sales`)
      .set('Authorization', `Bearer ${cashierToken}`);
    expect(salesRes.statusCode).toBe(200);
    expect(salesRes.body.length).toBe(1);

    const managerDel = await request(app)
      .delete(`/api/customers/${customerId}`)
      .set('Authorization', `Bearer ${managerToken}`);
    expect(managerDel.statusCode).toBe(200);
  });
});
