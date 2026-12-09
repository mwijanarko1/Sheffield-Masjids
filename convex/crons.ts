import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

/**
 * Sweep expired API rate-limit buckets off the request path.
 *
 * `rateLimits:consume` no longer prunes. Expired buckets are well past their
 * window, so an hourly sweep is enough. Each run is a bounded batch and
 * reschedules itself until the backlog is drained.
 */
crons.hourly(
  "prune expired api rate limit buckets",
  { minuteUTC: 17 },
  internal.rateLimits.pruneExpired,
  {},
);

export default crons;
