import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../server/app.js';

describe('API scaffolding', () => {
  const app = createApp();

  it('GET /api/health returns 200 and { status: "ok" }', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('unknown /api routes return JSON 404', async () => {
    const response = await request(app).get('/api/does-not-exist');

    expect(response.status).toBe(404);
    expect(response.headers['content-type']).toMatch(/application\/json/);
    expect(response.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'API endpoint not found.',
      },
    });
  });
});
