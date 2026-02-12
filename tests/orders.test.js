const request = require('supertest');
const app = require('../src/app');

describe('Order Endpoints', () => {
  describe('POST /api/orders', () => {
    it('should create a valid order', async () => {
      const res = await request(app)
        .post('/api/orders')
        .send({
          userId: 1,
          items: [{ productId: 2, quantity: 1 }],
        });
      expect(res.status).toBe(201);
      expect(res.body.status).toBe('pending');
      expect(typeof res.body.total).toBe('number'); // total should be a number, not a string
    });

    it('should reject order with missing items', async () => {
      const res = await request(app)
        .post('/api/orders')
        .send({ userId: 1 });
      expect(res.status).toBe(400);
    });

    it('should reject order for non-existent user', async () => {
      const res = await request(app)
        .post('/api/orders')
        .send({ userId: 999, items: [{ productId: 1, quantity: 1 }] });
      expect(res.status).toBe(404);
    });

    it('should reject order exceeding stock', async () => {
      const res = await request(app)
        .post('/api/orders')
        .send({
          userId: 1,
          items: [{ productId: 3, quantity: 99999 }],
        });
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/users/:id/order-summary', () => {
    it('should return correct order summary', async () => {
      // First create an order
      await request(app)
        .post('/api/orders')
        .send({
          userId: 2,
          items: [{ productId: 1, quantity: 2 }],
        });

      const res = await request(app).get('/api/users/2/order-summary');
      expect(res.status).toBe(200);
      expect(res.body.orderCount).toBe(1);
      expect(typeof res.body.totalSpent).toBe('number'); // should be a number
      expect(res.body.totalSpent).toBeGreaterThan(0);
    });
  });
});
