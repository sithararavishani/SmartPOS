process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../index');

describe('SmartPOS API Security & Health Tests', () => {
  test('GET / returns API running message', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ message: 'SmartPOS API is running...' });
  });

  test('GET / includes Helmet security headers', async () => {
    const res = await request(app).get('/');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  test('POST /api/auth/register rejects weak password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'weak@smartpos.com',
      password: '123',
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/Password/i);
  });

  test('POST /api/auth/login rejects invalid email', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'not-an-email',
      password: 'Password1',
    });
    expect(res.statusCode).toBe(400);
  });

  test('POST /api/auth/refresh requires refreshToken', async () => {
    const res = await request(app).post('/api/auth/refresh').send({});
    expect(res.statusCode).toBe(401);
  });

  test('GET /api/auth/profile denies access without token', async () => {
    const res = await request(app).get('/api/auth/profile');
    expect(res.statusCode).toBe(401);
  });

  test('GET /api/reports/stats denies access without token', async () => {
    const res = await request(app).get('/api/reports/stats');
    expect(res.statusCode).toBe(401);
  });
});
