import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';

process.env.JWT_SECRET = 'test-only-secret-not-for-production-123456789';
const databaseUrl = 'postgresql://test:test@localhost:5432/test';

describe('Health endpoint', () => {
  it('returns 200 when the database is reachable', async () => {
    const app = buildApp({ databaseUrl, checkDatabase: async () => undefined });
    try {
      const response = await app.inject({ method: 'GET', url: '/api/v1/health' });
      expect(response.statusCode).toBe(200);
      expect(response.json().database).toBe('connected');
    } finally {
      await app.close();
    }
  });

  it('returns 503 when the database check fails', async () => {
    const app = buildApp({ databaseUrl, checkDatabase: async () => { throw new Error('offline'); } });
    try {
      const response = await app.inject({ method: 'GET', url: '/api/v1/health' });
      expect(response.statusCode).toBe(503);
      expect(response.json().database).toBe('disconnected');
    } finally {
      await app.close();
    }
  });
});
