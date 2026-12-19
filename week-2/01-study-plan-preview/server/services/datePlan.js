const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** UTC midnight of a date, so day counting never depends on the server timezone. */
export function startOfUtcDay(date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

/**
 * Inclusive calendar-day count: today and the deadline are both counted.
 * Deadline today => 1 day. Past deadline => 0 (caller rejects).
 */
export function inclusiveDaysBetween(startDate, endDate) {
  const start = startOfUtcDay(startDate);
  const end = startOfUtcDay(endDate);
  const diff = Math.round((end.getTime() - start.getTime()) / MS_PER_DAY);
  return diff < 0 ? 0 : diff + 1;
}

export function utcDateString(date) {
  return startOfUtcDay(date).toISOString().slice(0, 10);
}

export function assertPlanWindow(deadline, now = new Date()) {
  const days = inclusiveDaysBetween(now, deadline);
  if (days === 0) return { ok: false, status: 400, message: 'The goal deadline is in the past.' };
  if (days > 30) return { ok: false, status: 400, message: 'A plan cannot span more than 30 days.' };
  return { ok: true, days };
}
