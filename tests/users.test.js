const request = require('supertest');
const app = require('../src/app');

describe('User Endpoints', () => {
  describe('GET /api/users', () => {
    it('should return all users', async () => {
      const res = await request(app).get('/api/users');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(3);
    });

    it('should filter users by role', async () => {
      const res = await request(app).get('/api/users?role=admin');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].name).toBe('Alice Johnson');
    });
  });

  describe('GET /api/users/:id', () => {
    it('should return a user by ID', async () => {
      const res = await request(app).get('/api/users/1');
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Alice Johnson');
    });

    it('should return 404 for non-existent user', async () => {
      const res = await request(app).get('/api/users/999');
      expect(res.status).toBe(404);
    });
  });

  describe('POST /api/users', () => {
    it('should create a new user', async () => {
      const res = await request(app)
        .post('/api/users')
        .send({ name: 'Diana Prince', email: 'diana@example.com' });
      expect(res.status).toBe(201);
      expect(res.body.name).toBe('Diana Prince');
      expect(res.body.role).toBe('user');
    });

    it('should reject duplicate email', async () => {
      const res = await request(app)
        .post('/api/users')
        .send({ name: 'Fake Alice', email: 'alice@example.com' });
      expect(res.status).toBe(409);
    });

    it('should reject missing fields', async () => {
      const res = await request(app)
        .post('/api/users')
        .send({ name: 'No Email' });
      expect(res.status).toBe(400);
    });
  });
});
