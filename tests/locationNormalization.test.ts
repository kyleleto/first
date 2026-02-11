import { describe, expect, it } from 'vitest';
import { normalizeLocation } from '@/lib/analysis/locationNormalization';

describe('normalizeLocation', () => {
  it('detects US state code locations', () => {
    const result = normalizeLocation('Buffalo, NY');
    expect(result.isUnitedStates).toBe(true);
    expect(result.remoteStatus).toBe('onsite');
  });

  it('detects remote us only', () => {
    const result = normalizeLocation('Remote - US only');
    expect(result.remoteStatus).toBe('remote');
    expect(result.isUsRemote).toBe(true);
  });

  it('detects known non-us', () => {
    const result = normalizeLocation('Toronto, Canada');
    expect(result.isUnitedStates).toBe(false);
  });
});
