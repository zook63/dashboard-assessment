/** UTC calendar helpers shared by reporting queries and tests. */

export function toDateString(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Midnight UTC for the calendar day containing `d`. */
export function startOfUtcDay(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

/** Inclusive list of YYYY-MM-DD strings from `start` through `end`. */
export function dateRangeInclusive(start: string, end: string): string[] {
  const dates: string[] = [];
  let cur = startOfUtcDay(new Date(`${start}T00:00:00.000Z`));
  const endDay = startOfUtcDay(new Date(`${end}T00:00:00.000Z`));
  while (cur <= endDay) {
    dates.push(toDateString(cur));
    cur = new Date(cur.getTime() + 86_400_000);
  }
  return dates;
}

export function rollingWindowIso(days: number, now = new Date()): string {
  return new Date(now.getTime() - days * 86_400_000).toISOString();
}

export function reportMeta(windowStart: string, windowEnd: string, now = new Date()) {
  return {
    generated_at: now.toISOString(),
    window_start: windowStart,
    window_end: windowEnd,
  };
}
