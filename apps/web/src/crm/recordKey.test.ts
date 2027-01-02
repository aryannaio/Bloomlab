import { describe, it, expect } from 'vitest';
import { recordKey } from './recordKey';
describe('training record keys', () => {
  it('derives a valid identifier and keeps earlier sales intact', () => {
    const records = { 'early-bird': {}, 'early-bird-2': {} };
    expect(recordKey('  Early bird! ', records)).toBe('early-bird-3');
    expect(Object.keys(records)).toHaveLength(2);
  });
  it.each(['2027 trial', 'constructor', 'prototype', '👋', 'a'.repeat(99)])(
    'avoids reserved or invalid keys for %s',
    (name) => {
      const id = recordKey(name, {});
      expect(id).toMatch(/^[a-z][a-z0-9_-]{0,79}$/);
      expect(['constructor', 'prototype']).not.toContain(id);
    },
  );
});
