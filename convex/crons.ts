import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

/**
 * Sweep expired API rate-limit buckets off the request path.
 *
 * Pruning used to run inside `rateLimits:consume`, so every call read and
 * sometimes deleted rows that other callers were writing — one of the OCC
 * conflict sources in issue #211. Expired buckets are well past their window, so
 * an hourly sweep is enough to keep the table bounded.
 */
crons.hourly(
  "prune expired api rate limit buckets",
  { minuteUTC: 17 },
  internal.rateLimits.pruneExpired,
  {},
);

export default crons;
