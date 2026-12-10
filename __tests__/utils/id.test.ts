/**
 * Utility Function Tests
 */

import { generateId, today, now } from '../../src/utils/id';

describe('generateId', () => {
  it('returns a string', () => {
    expect(typeof generateId()).toBe('string');
  });

  it('returns unique IDs', () => {
    const ids = new Set(Array.from({ length: 1000 }, () => generateId()));
    expect(ids.size).toBe(1000);
  });

  it('returns non-empty strings', () => {
    expect(generateId().length).toBeGreaterThan(0);
  });
});

describe('today', () => {
  it('returns a date string in YYYY-MM-DD format', () => {
    const result = today();
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('now', () => {
  it('returns an ISO-like timestamp string', () => {
    const result = now();
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(10);
  });
});
