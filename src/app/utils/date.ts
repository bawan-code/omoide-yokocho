/** Calendar days between two dates (local time), ignoring the time of day. */
function daysBetween(from: Date, to: Date): number {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((end.getTime() - start.getTime()) / 86_400_000);
}

/**
 * Personal, relative date for recent memories: "heute", "gestern", "vor 3 Tagen", "vor 2 Wochen".
 * Older than four weeks (or in the future): the date, e.g. "07.12.2026".
 */
export function formatRelativeDate(value: string | Date, now = new Date()): string {
  const date = new Date(value);
  const days = daysBetween(date, now);
  if (days === 0) return 'heute';
  if (days === 1) return 'gestern';
  if (days > 1 && days < 7) return `vor ${days} Tagen`;
  if (days >= 7 && days < 28) {
    const weeks = Math.floor(days / 7);
    return weeks === 1 ? 'vor einer Woche' : `vor ${weeks} Wochen`;
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}.${month}.${date.getFullYear()}`;
}
