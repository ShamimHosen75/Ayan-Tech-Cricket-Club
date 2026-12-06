import { cacheLife } from "next/cache";

/**
 * The current time, shared across visitors and refreshed every minute.
 * Pages that pick the next fixture or latest result call this so they can
 * still be served from cache.
 *
 * CLOCK_OVERRIDE (an ISO date-time) pins the clock for previews and tests.
 * Leave it unset in production.
 */
export async function getNow(): Promise<number> {
  "use cache";
  cacheLife("minutes");
  const override = process.env.CLOCK_OVERRIDE;
  if (override) {
    const t = Date.parse(override);
    if (!Number.isNaN(t)) return t;
  }
  return Date.now();
}
