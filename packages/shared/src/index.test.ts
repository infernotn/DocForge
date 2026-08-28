import { describe, expect, it } from 'vitest';
import { APP_NAME, DEFAULT_API_URL } from './index';

describe('shared config', () => {
  it('exposes the application metadata', () => {
    expect(APP_NAME).toBe('DocForge');
    expect(DEFAULT_API_URL).toBe('http://localhost:3000');
  });
});
