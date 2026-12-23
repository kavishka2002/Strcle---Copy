// Colombo time, including the whole of December 29.
const start = Date.parse("2026-12-23T00:00:00+05:30");
const end = Date.parse("2026-12-30T00:00:00+05:30");

export function christmasWindow(now: number) {
  return { active: now >= start && now < end, next: now < start ? start : now < end ? end : null };
}
