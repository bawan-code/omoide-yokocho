import { formatRelativeDate } from './date';

describe('formatRelativeDate', () => {
  const now = new Date(2026, 11, 10, 9, 0); // 10.12.2026, 09:00

  it('uses words for recent days', () => {
    expect(formatRelativeDate(new Date(2026, 11, 10, 0, 5), now)).toBe('heute');
    expect(formatRelativeDate(new Date(2026, 11, 9, 23, 50), now)).toBe('gestern');
    expect(formatRelativeDate(new Date(2026, 11, 7, 12, 0), now)).toBe('vor 3 Tagen');
  });

  it('counts weeks up to four weeks', () => {
    expect(formatRelativeDate(new Date(2026, 11, 3), now)).toBe('vor einer Woche');
    expect(formatRelativeDate(new Date(2026, 10, 24), now)).toBe('vor 2 Wochen');
    expect(formatRelativeDate(new Date(2026, 10, 13), now)).toBe('vor 3 Wochen');
  });

  it('shows the date for older memories', () => {
    expect(formatRelativeDate(new Date(2026, 10, 12), now)).toBe('12.11.2026');
    expect(formatRelativeDate(new Date(2025, 0, 5), now)).toBe('05.01.2025');
  });
});
