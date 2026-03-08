const BRT_OFFSET_MS = 3 * 60 * 60 * 1000; // UTC-3

/**
 * Parses an ISO date string stored in UTC as a local Date in BRT (UTC-3).
 *
 * Dates are stored in UTC representing BRT midnight/end-of-day:
 *   startDate: "2026-03-08T03:00:00.000Z" = March 8 00:00 BRT
 *   endDate:   "2026-03-19T02:59:59.999Z" = March 18 23:59 BRT
 *
 * Subtracting 3h before extracting the date part ensures the display matches
 * the day originally selected by the user in Brazil.
 */
export function parseLocalDate(iso: string): Date {
  const brtIso = new Date(
    new Date(iso).getTime() - BRT_OFFSET_MS
  ).toISOString();
  const parts = brtIso.slice(0, 10).split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  return new Date(year, month - 1, day);
}
