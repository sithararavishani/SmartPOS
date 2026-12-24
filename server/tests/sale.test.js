const request = require('supertest');
const app = require('../index');
const Product = require('../models/Product');
const { seedUsers } = require('./helpers');

describe('Sale API Tests', () => {
  test('Cashier creates sale, stock decreases, invoiceNo generated, and refund restores stock', async () => {
    const { adminToken, managerToken, cashierToken } = await seedUsers();

    const catRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Displays' });

    const prodRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Monitor',
        sku: 'MN-200',
        price: 200,
        costPrice: 120,
        stock: 10,
        minStock: 2,
        category: catRes.body._id,
      });
    const productId = prodRes.body._id;

    const saleRes = await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${cashierToken}`)
      .send({
        items: [{ product: productId, quantity: 3, price: 200 }],
        paymentMethod: 'Cash',
      });
    expect(saleRes.statusCode).toBe(201);
    expect(saleRes.body.invoiceNo).toMatch(/^INV-\d{4}-\d{4}$/);
    expect(saleRes.body.totalAmount).toBe(600);

    const afterSaleProd = await Product.findById(productId);
    expect(afterSaleProd.stock).toBe(7);

    const allSalesRes = await request(app)
      .get('/api/sales')
      .set('Authorization', `Bearer ${managerToken}`);
    expect(allSalesRes.statusCode).toBe(200);
    expect(allSalesRes.body.length).toBe(1);

    const mySalesRes = await request(app)
      .get('/api/sales/my')
      .set('Authorization', `Bearer ${cashierToken}`);
    expect(mySalesRes.statusCode).toBe(200);
    expect(mySalesRes.body.length).toBe(1);

    const refundRes = await request(app)
      .put(`/api/sales/${saleRes.body._id}/refund`)
      .set('Authorization', `Bearer ${managerToken}`);
    expect(refundRes.statusCode).toBe(200);
    expect(refundRes.body.orderStatus).toBe('Refunded');

    const afterRefundProd = await Product.findById(productId);
    expect(afterRefundProd.stock).toBe(10);
  });

  test('Admin/Manager can cancel a sale', async () => {
    const { adminToken, cashierToken } = await seedUsers();

    const catRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Stands' });

    const prodRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Stand',
        sku: 'ST-1',
        price: 30,
        costPrice: 15,
        stock: 10,
        minStock: 2,
        category: catRes.body._id,
      });

    const saleRes = await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${cashierToken}`)
      .send({
        items: [{ product: prodRes.body._id, quantity: 1, price: 30 }],
      });

    const cancelRes = await request(app)
      .put(`/api/sales/${saleRes.body._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ orderStatus: 'Cancelled' });
    expect(cancelRes.statusCode).toBe(200);
    expect(cancelRes.body.orderStatus).toBe('Cancelled');
  });

  test('Sale with insufficient stock returns 400', async () => {
    const { adminToken, cashierToken } = await seedUsers();

    const catRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Storage' });

    const prodRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'USB Drive',
        sku: 'USB-1',
        price: 15,
        costPrice: 8,
        stock: 2,
        minStock: 1,
        category: catRes.body._id,
      });

    const saleRes = await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${cashierToken}`)
      .send({
        items: [{ product: prodRes.body._id, quantity: 5, price: 15 }],
      });
    expect(saleRes.statusCode).toBe(400);
    expect(saleRes.body.message).toMatch(/Insufficient stock/i);
  });
});
