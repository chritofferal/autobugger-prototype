const request = require('supertest');
const app = require('../src/app');

describe('Product Endpoints', () => {
  describe('GET /api/products', () => {
    it('should return all products', async () => {
      const res = await request(app).get('/api/products');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(3);
    });

    it('should filter products by category', async () => {
      const res = await request(app).get('/api/products?category=widgets');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
    });

    it('should filter products by max price', async () => {
      const res = await request(app).get('/api/products?maxPrice=30');
      expect(res.status).toBe(200);
      // Should return Widget A (29.99) and Doohickey C (9.99)
      expect(res.body).toHaveLength(2);
    });
  });

  describe('GET /api/products/:id', () => {
    it('should return a product by ID', async () => {
      const res = await request(app).get('/api/products/1');
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Widget A');
    });

    it('should return 404 for non-existent product', async () => {
      const res = await request(app).get('/api/products/999');
      expect(res.status).toBe(404);
    });
  });

  describe('PATCH /api/products/:id/stock', () => {
    it('should update product stock', async () => {
      const res = await request(app)
        .patch('/api/products/1/stock')
        .send({ quantity: 10 });
      expect(res.status).toBe(200);
      expect(res.body.stock).toBe(110);
    });

    it('should not allow negative stock', async () => {
      const res = await request(app)
        .patch('/api/products/1/stock')
        .send({ quantity: -9999 });
      // Stock should not go below 0
      expect(res.body.stock).toBeGreaterThanOrEqual(0);
    });
  });
});
