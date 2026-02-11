import { describe, expect, it } from 'vitest';
import { scoreCompanyFit } from '@/lib/analysis/fitScoring';

describe('scoreCompanyFit', () => {
  it('returns pass for strong signals', () => {
    const result = scoreCompanyFit({
      employeeCount: 120,
      industryHints: ['software sales'],
      roleCompHints: [40],
      locationHints: ['Remote - US only'],
      allowsUsRemote: true
    });

    expect(result.decision).toBe('Pass');
    expect(result.score).toBeGreaterThanOrEqual(70);
  });

  it('returns unknown when no data signals are available', () => {
    const result = scoreCompanyFit({
      industryHints: [],
      roleCompHints: [],
      locationHints: []
    });

    expect(result.decision).toBe('Unknown');
  });
});
