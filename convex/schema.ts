import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { articleFields } from "./lib/articleFields";

// Validators for prayer time structures (matches existing JSON shape)
const prayerTimeValidator = v.object({
  date: v.number(),
  fajr: v.string(),
  shurooq: v.string(),
  dhuhr: v.string(),
  asr: v.string(),
  asr_mithl2: v.optional(v.string()),
  maghrib: v.string(),
  isha: v.string(),
});

const iqamahTimeRangeValidator = v.object({
  date_range: v.string(),
  fajr: v.string(),
  dhuhr: v.string(),
  asr: v.string(),
  maghrib: v.optional(v.string()),
  isha: v.string(),
  jummah: v.optional(v.string()),
});

const ramadanPrayerTimeValidator = v.object({
  ramadan_day: v.number(),
  gregorian: v.string(),
  fajr: v.string(),
  shurooq: v.string(),
  dhuhr: v.string(),
  asr: v.string(),
  maghrib: v.string(),
  isha: v.string(),
});

export default defineSchema({
  /** Blog posts and how-to guides, published by scripts/seed-articles.ts. */
  articles: defineTable(articleFields).index("by_section_slug", ["section", "slug"]),

  cities: defineTable({
    slug: v.string(),
    name: v.string(),
    region: v.optional(v.string()),
    countryCode: v.string(),
    countryName: v.string(),
    timezone: v.string(),
    lat: v.optional(v.number()),
    lng: v.optional(v.number()),
  })
    .index("by_slug", ["slug"])
    .index("by_country", ["countryCode"]),

  mosques: defineTable({
    id: v.string(),
    name: v.string(),
    address: v.string(),
    lat: v.number(),
    lng: v.number(),
    slug: v.string(),
    citySlug: v.optional(v.string()),
    cityName: v.optional(v.string()),
    countryCode: v.optional(v.string()),
    countryName: v.optional(v.string()),
    timezone: v.optional(v.string()),
    website: v.optional(v.string()),
    isHidden: v.optional(v.boolean()),
    kind: v.optional(v.union(v.literal("mosque"), v.literal("city"))),
    updatedAt: v.optional(v.number()),
  })
    .index("by_slug", ["slug"])
    .index("by_city_slug", ["citySlug"])
    .index("by_mosque_id", ["id"])
    .index("by_updatedAt", ["updatedAt"]),

  monthlyPrayerTimes: defineTable({
    mosqueSlug: v.string(),
    month: v.string(), // "january", "february", etc.
    year: v.number(),
    monthDisplay: v.string(), // "JANUARY", "FEBRUARY", etc.
    prayerTimes: v.array(prayerTimeValidator),
    iqamahTimes: v.array(iqamahTimeRangeValidator),
    jummahIqamah: v.string(),
    updatedAt: v.optional(v.number()),
  })
    .index("by_mosque_month_year", ["mosqueSlug", "month", "year"]),

  ramadanTimetables: defineTable({
    mosqueSlug: v.string(),
    month: v.string(),
    gregorianStart: v.string(),
    gregorianEnd: v.string(),
    prayerTimes: v.array(ramadanPrayerTimeValidator),
    iqamahTimes: v.array(iqamahTimeRangeValidator),
    jummahIqamah: v.string(),
    updatedAt: v.optional(v.number()),
  })
    .index("by_mosque", ["mosqueSlug"])
    .index("by_mosque_and_start", ["mosqueSlug", "gregorianStart"]),

  /** Single-row UK BST start/end dates (same shape as public/docs/dst-start-end.json). */
  ukDstCalendar: defineTable({
    key: v.literal("singleton"),
    ukDstDates: v.array(
      v.object({
        year: v.number(),
        start_date: v.string(),
        end_date: v.string(),
      }),
    ),
    updatedAt: v.optional(v.number()),
  }).index("by_key", ["key"]),

  dataRevisions: defineTable({
    key: v.literal("global"),
    dataRevision: v.number(),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  /**
   * Device push subscriptions for iqamah-change alerts.
   * Public registration (no auth), validate tightly and rate-limit.
   * Tokens are sensitive; never log full values.
   */
  pushSubscriptions: defineTable({
    token: v.string(),
    platform: v.union(v.literal("ios"), v.literal("android")),
    mosqueSlug: v.string(),
    iqamahChangeAlertsEnabled: v.boolean(),
    lastSeenAt: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_token", ["token"])
    .index("by_mosque_enabled", ["mosqueSlug", "iqamahChangeAlertsEnabled"])
    .index("by_last_seen", ["lastSeenAt"]),

  /**
   * Dedup + delivery tracking for one admin publish/import event per mosque.
   */
  iqamahChangeAlertsSent: defineTable({
    mosqueSlug: v.string(),
    publishEventId: v.string(),
    status: v.union(v.literal("in_progress"), v.literal("completed")),
    deliveredFingerprints: v.array(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
    completedAt: v.optional(v.number()),
  }).index("by_mosque_event", ["mosqueSlug", "publishEventId"]),

  /**
   * API friction reports from external agents. Private: only reachable through
   * the intake secret and admin secret mutations in convex/feedback.ts.
   * clientKey is a salted hash of the verified client network, never a raw IP.
   */
  feedbackReports: defineTable({
    schemaVersion: v.literal(1),
    status: v.literal("received"),
    category: v.union(
      v.literal("request_error"),
      v.literal("documentation"),
      v.literal("unexpected_response"),
      v.literal("missing_data"),
    ),
    summary: v.string(),
    request: v.object({
      method: v.union(v.literal("GET"), v.literal("HEAD")),
      path: v.string(),
      query: v.array(v.object({ key: v.string(), value: v.string() })),
    }),
    response: v.optional(
      v.object({
        status: v.number(),
        contentType: v.optional(v.string()),
        bodyExcerpt: v.optional(v.string()),
      }),
    ),
    expected: v.string(),
    actual: v.string(),
    reproduction: v.array(v.string()),
    agent: v.optional(v.object({ name: v.string(), version: v.optional(v.string()) })),
    fingerprint: v.string(),
    clientKey: v.string(),
    createdAt: v.number(),
    expiresAt: v.number(),
  })
    .index("by_fingerprint", ["fingerprint"])
    .index("by_expires", ["expiresAt"])
    .index("by_created", ["createdAt"]),

  /** One row per accepted intake attempt per scope ("global" and "ip:<hash>"). */
  feedbackAttempts: defineTable({
    scope: v.string(),
    at: v.number(),
  })
    .index("by_scope_at", ["scope", "at"])
    .index("by_at", ["at"]),

  /** Daily outcome counters: "<yyyy-mm-dd>:<accepted|duplicate|throttled|...>". */
  feedbackCounters: defineTable({
    key: v.string(),
    count: v.number(),
  }).index("by_key", ["key"]),

  /** Rate limit counters for unauthenticated public requests. */
  rateLimitBuckets: defineTable({
    key: v.string(),
    windowStart: v.number(),
    count: v.number(),
    acceptedAt: v.optional(v.array(v.number())),
  })
    .index("by_key", ["key"])
    .index("by_window_start", ["windowStart"]),
});
