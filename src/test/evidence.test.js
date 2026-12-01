import { describe, it, expect } from 'vitest';
import { validRecords, getRecord, latestRecord } from '../utils/evidence';
import shipped from '../data/experimentEvidence.json';

const rec = (over = {}) => ({
  experimentId: 'C',
  actualResult: 'Validation succeeded',
  completedAt: '2026-11-28T10:00:00Z',
  evidence: 'curl output saved in c.txt',
  ...over,
});

describe('validRecords', () => {
  it.each([[[]], [null], [{}], ['x'], [undefined]])('returns [] for %j', (raw) => {
    expect(validRecords(raw)).toEqual([]);
  });

  it.each([
    null,
    rec({ experimentId: 'Z' }),
    rec({ experimentId: 'A' }),
    rec({ actualResult: '  ' }),
    rec({ actualResult: undefined }),
    rec({ evidence: '' }),
    rec({ evidence: 42 }),
    rec({ completedAt: 'yesterday' }),
    rec({ completedAt: undefined }),
  ])('rejects %j', (bad) => {
    expect(validRecords([bad])).toEqual([]);
  });

  it('drops an unknown outcome and invalid observations but keeps the record', () => {
    const [kept] = validRecords([
      rec({
        outcome: 'maybe',
        observations: [null, { segment: 'nowhere', note: 'x' }, { segment: 'proxy-backend', note: '' }, { segment: 'proxy-backend', note: 'readable' }],
      }),
    ]);
    expect(kept.outcome).toBeUndefined();
    expect(kept.observations).toEqual([{ segment: 'proxy-backend', note: 'readable' }]);
  });
});

describe('getRecord / latestRecord', () => {
  const older = rec({ completedAt: '2026-11-01T00:00:00Z', actualResult: 'old' });
  const newer = rec({ completedAt: '2026-11-29T00:00:00Z', actualResult: 'new' });

  it('picks the newest by completedAt, not by file order', () => {
    expect(getRecord([newer, older], 'C').actualResult).toBe('new');
    expect(latestRecord([newer, older]).actualResult).toBe('new');
  });

  it('returns null when there is nothing', () => {
    expect(getRecord([older], 'B')).toBeNull();
    expect(latestRecord([])).toBeNull();
  });

  it('ships an empty evidence file', () => {
    expect(shipped).toEqual([]);
  });
});
