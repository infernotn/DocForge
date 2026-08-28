import { describe, expect, it } from 'vitest';
import { app } from '../src/index.js';

describe('API health endpoint', () => {
  it('returns the app health payload', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/health',
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      ok: true,
      app: 'DocForge',
      mode: 'server',
    });
  });
});
