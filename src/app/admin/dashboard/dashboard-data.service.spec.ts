import { todayIso } from './dashboard-data.service';

describe('todayIso', () => {
  it('returns the local date as YYYY-MM-DD, zero-padded', () => {
    expect(todayIso(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });

  it('uses the local date, not UTC, just after local midnight', () => {
    expect(todayIso(new Date(2026, 11, 31, 0, 1))).toBe('2026-12-31');
  });
});
