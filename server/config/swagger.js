const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'SmartPOS API',
    version: '1.0.0',
    description: 'Business Management & Point of Sale (POS) REST API',
  },
  servers: [{ url: 'http://localhost:5000/api' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/auth/register': {
      post: { summary: 'Register a user', tags: ['Auth'] },
    },
    '/auth/login': {
      post: { summary: 'Login and get JWT + Refresh Token', tags: ['Auth'] },
    },
    '/auth/refresh': {
      post: { summary: 'Refresh access token', tags: ['Auth'] },
    },
    '/products': {
      get: { summary: 'List products (search, category, barcode, lowStock)', tags: ['Products'] },
      post: { summary: 'Create product (Admin/Manager)', tags: ['Products'] },
    },
    '/products/{id}/adjust-stock': {
      post: { summary: 'Manual stock IN/OUT adjustment (Admin/Manager)', tags: ['Products'] },
    },
    '/sales': {
      get: { summary: 'List all sales (Admin/Manager)', tags: ['Sales'] },
      post: { summary: 'Create a POS sale with optional loyalty redemption', tags: ['Sales'] },
    },
    '/sales/{id}/invoice': {
      get: { summary: 'Download PDF invoice', tags: ['Sales'] },
    },
    '/sales/{id}/refund': {
      put: { summary: 'Refund completed sale and restore stock', tags: ['Sales'] },
    },
    '/reports/stats': {
      get: { summary: 'Dashboard KPI stats', tags: ['Reports'] },
    },
    '/reports/profit': {
      get: { summary: 'Profit & Margin report', tags: ['Reports'] },
    },
    '/settings': {
      get: { summary: 'Get store currency & tax settings', tags: ['Settings'] },
      put: { summary: 'Update store currency & tax settings', tags: ['Settings'] },
    },
  },
};

module.exports = swaggerSpec;
