const request = require('supertest');
const app = require('../index');
const { seedUsers } = require('./helpers');

describe('Auth API Tests', () => {
  test('POST /api/auth/register creates a new user with valid data', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'New User',
      email: 'newuser@test.com',
      password: 'Password123',
      role: 'cashier',
    });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body).toHaveProperty('refreshToken');
    expect(res.body.email).toBe('newuser@test.com');
  });

  test('POST /api/auth/register rejects duplicate email', async () => {
    await seedUsers();
    const res = await request(app).post('/api/auth/register').send({
      name: 'Dup User',
      email: 'admin@test.com',
      password: 'Password123',
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/exists/i);
  });

  test('POST /api/auth/register rejects weak password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Weak User',
      email: 'weak@test.com',
      password: '123',
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/password/i);
  });

  test('POST /api/auth/login succeeds with valid credentials', async () => {
    await seedUsers();
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@test.com',
      password: 'Password123',
    });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body).toHaveProperty('refreshToken');
    expect(res.body.role).toBe('admin');
  });

  test('POST /api/auth/login fails with wrong password', async () => {
    await seedUsers();
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@test.com',
      password: 'WrongPassword1',
    });
    expect(res.statusCode).toBe(401);
  });

  test('GET /api/auth/profile returns user with valid token', async () => {
    const { adminToken } = await seedUsers();
    const res = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.email).toBe('admin@test.com');
    expect(res.body).not.toHaveProperty('password');
  });

  test('GET /api/auth/profile denies access without token', async () => {
    const res = await request(app).get('/api/auth/profile');
    expect(res.statusCode).toBe(401);
  });

  test('POST /api/auth/refresh returns new tokens with valid refreshToken', async () => {
    await seedUsers();
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'admin@test.com',
      password: 'Password123',
    });
    const res = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: loginRes.body.refreshToken });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body).toHaveProperty('refreshToken');
  });
});
