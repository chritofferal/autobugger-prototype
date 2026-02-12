const request = require('supertest');
const app = require('../src/app');

describe('Search Endpoint', () => {
  describe('GET /api/search', () => {
    it('should find products by name (case-insensitive)', async () => {
      const res = await request(app).get('/api/search?q=widget');
      expect(res.status).toBe(200);
      expect(res.body.products).toHaveLength(1);
      expect(res.body.products[0].name).toBe('Widget A');
    });

    it('should find users by name (case-insensitive)', async () => {
      const res = await request(app).get('/api/search?q=alice');
      expect(res.status).toBe(200);
      expect(res.body.users).toHaveLength(1);
      expect(res.body.users[0].name).toBe('Alice Johnson');
    });

    it('should require a search query', async () => {
      const res = await request(app).get('/api/search');
      expect(res.status).toBe(400);
    });
  });
});
