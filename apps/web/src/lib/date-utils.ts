/**
 * Parses an ISO date string (e.g. "2026-03-08T00:00:00.000Z") as a local Date,
 * avoiding the UTC-to-local shift that would cause the date to display as the
 * previous day for timezones behind UTC (e.g. UTC-3 Brazil).
 *
 * Only the YYYY-MM-DD part is used; time and timezone offset are ignored.
 */
export function parseLocalDate(iso: string): Date {
  const parts = iso.slice(0, 10).split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  return new Date(year, month - 1, day);
}
