import { RecentItem, mergeRecent, timeAgo, todayIso } from './dashboard-data.service';

describe('todayIso', () => {
  it('returns the local date as YYYY-MM-DD, zero-padded', () => {
    expect(todayIso(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });

  it('uses the local date, not UTC, just after local midnight', () => {
    expect(todayIso(new Date(2026, 11, 31, 0, 1))).toBe('2026-12-31');
  });
});

describe('mergeRecent', () => {
  const item = (section: RecentItem['section'], id: string, updatedAt: string): RecentItem => ({
    section,
    id,
    label: id,
    updatedAt,
  });

  it('orders items from all tables by updatedAt, newest first', () => {
    const news = [item('news', 'n1', '2026-12-04T10:00:00Z'), item('news', 'n2', '2026-12-01T10:00:00Z')];
    const events = [item('events', 'e1', '2026-12-05T08:00:00Z')];
    const projects = [item('projects', 'p1', '2026-12-03T10:00:00Z')];

    expect(mergeRecent([news, events, projects]).map(i => i.id)).toEqual(['e1', 'n1', 'p1', 'n2']);
  });

  it('cuts the result to the limit', () => {
    const news = ['01', '02', '03', '04'].map(d => item('news', `n${d}`, `2026-12-${d}T00:00:00Z`));
    const events = ['05', '06', '07'].map(d => item('events', `e${d}`, `2026-12-${d}T00:00:00Z`));

    expect(mergeRecent([news, events], 5).map(i => i.id)).toEqual(['e07', 'e06', 'e05', 'n04', 'n03']);
  });

  it('returns an empty list when every table is empty', () => {
    expect(mergeRecent([[], [], [], []])).toEqual([]);
  });
});

describe('timeAgo', () => {
  const now = new Date('2026-12-05T12:00:00Z');
  const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();
  const MIN = 60_000;

  it('says "just now" under a minute (and for times slightly in the future)', () => {
    expect(timeAgo(ago(30_000), now)).toBe('just now');
    expect(timeAgo(ago(-5_000), now)).toBe('just now');
  });

  it('counts minutes under an hour', () => {
    expect(timeAgo(ago(MIN), now)).toBe('1 min ago');
    expect(timeAgo(ago(59 * MIN), now)).toBe('59 min ago');
  });

  it('counts hours under a day', () => {
    expect(timeAgo(ago(60 * MIN), now)).toBe('1 h ago');
    expect(timeAgo(ago(23 * 60 * MIN + 59 * MIN), now)).toBe('23 h ago');
  });

  it('counts days from one day on', () => {
    expect(timeAgo(ago(24 * 60 * MIN), now)).toBe('1 d ago');
    expect(timeAgo(ago(40 * 24 * 60 * MIN), now)).toBe('40 d ago');
  });
});
