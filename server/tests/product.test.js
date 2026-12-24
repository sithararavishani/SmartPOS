const request = require('supertest');
const app = require('../index');
const { seedUsers } = require('./helpers');

describe('Product API Tests', () => {
  test('Admin creates category and product, then lists with filters', async () => {
    const { adminToken } = await seedUsers();

    const catRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Electronics', description: 'Tech items' });
    expect(catRes.statusCode).toBe(201);

    const prodRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Wireless Mouse',
        sku: 'WM-100',
        barcode: '111222333',
        price: 25,
        costPrice: 12,
        stock: 3,
        minStock: 5,
        category: catRes.body._id,
      });
    expect(prodRes.statusCode).toBe(201);

    const listRes = await request(app).get('/api/products');
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.length).toBe(1);

    const searchRes = await request(app).get('/api/products?search=Mouse');
    expect(searchRes.body.length).toBe(1);

    const barcodeRes = await request(app).get('/api/products?barcode=111222333');
    expect(barcodeRes.body.length).toBe(1);

    const lowStockRes = await request(app).get('/api/products?lowStock=true');
    expect(lowStockRes.body.length).toBe(1);
  });

  test('Manager can update, adjust stock, and delete product', async () => {
    const { adminToken, managerToken } = await seedUsers();

    const catRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Peripherals' });

    const prodRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Keyboard',
        sku: 'KB-100',
        price: 50,
        costPrice: 25,
        stock: 10,
        minStock: 2,
        category: catRes.body._id,
      });
    const productId = prodRes.body._id;

    const updateRes = await request(app)
      .put(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ price: 55 });
    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.price).toBe(55);

    const adjustRes = await request(app)
      .post(`/api/products/${productId}/adjust-stock`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ type: 'IN', quantity: 5 });
    expect(adjustRes.statusCode).toBe(200);
    expect(adjustRes.body.stock).toBe(15);

    const delRes = await request(app)
      .delete(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${managerToken}`);
    expect(delRes.statusCode).toBe(200);
  });

  test('Cashier gets 403 on create, update, and delete product', async () => {
    const { adminToken, cashierToken } = await seedUsers();

    const catRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Cables' });

    const prodRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Cable',
        sku: 'CB-1',
        price: 10,
        costPrice: 5,
        stock: 20,
        minStock: 2,
        category: catRes.body._id,
      });
    const productId = prodRes.body._id;

    const createRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${cashierToken}`)
      .send({ name: 'Denied', sku: 'DN-1', price: 5 });
    expect(createRes.statusCode).toBe(403);

    const updateRes = await request(app)
      .put(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${cashierToken}`)
      .send({ price: 12 });
    expect(updateRes.statusCode).toBe(403);

    const delRes = await request(app)
      .delete(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${cashierToken}`);
    expect(delRes.statusCode).toBe(403);
  });
});
