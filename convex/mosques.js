import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./admin";
import { checkOptionalReadSecret, requireReadSecret } from "./lib/readAccess";

const DEFAULT_CITY = {
  slug: "sheffield",
  name: "Sheffield",
  region: "South Yorkshire",
  countryCode: "GB",
  countryName: "United Kingdom",
  timezone: "Europe/London",
  lat: 53.3811,
  lng: -1.4701,
};

function normalizeCitySlug(citySlug) {
  const normalized = citySlug.trim().toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalized)) {
    throw new Error("Invalid citySlug");
  }
  return normalized;
}

function mosqueResponse(m) {
  const citySlug = m.citySlug ?? DEFAULT_CITY.slug;
  const cityName = m.cityName ?? DEFAULT_CITY.name;
  const countryCode = m.countryCode ?? DEFAULT_CITY.countryCode;
  const countryName = m.countryName ?? DEFAULT_CITY.countryName;
  const timezone = m.timezone ?? DEFAULT_CITY.timezone;
  const isHidden = !!m.isHidden;

  return {
    id: m.id,
    name: m.name,
    address: m.address,
    lat: m.lat,
    lng: m.lng,
    slug: m.slug,
    citySlug,
    cityName,
    countryCode,
    countryName,
    timezone,
    website: m.website,
    isHidden,
    // Omit when unset: manufacturing "mosque" would let a stale Convex row
    // override the static registry's "city" tag on the client.
    ...(m.kind === "city" || m.kind === "mosque" ? { kind: m.kind } : {}),
    // Expo currently accepts snake_case from Convex; keep both during the transition.
    is_hidden: isHidden,
  };
}

function sortMosques(mosques) {
  return mosques.slice().sort((a, b) => {
    const city = a.cityName.localeCompare(b.cityName);
    if (city !== 0) return city;
    return a.name.localeCompare(b.name);
  });
}

async function bumpDataRevision(ctx) {
  const now = Date.now();
  const existing = await ctx.db
    .query("dataRevisions")
    .withIndex("by_key", (q) => q.eq("key", "global"))
    .unique();

  if (existing) {
    await ctx.db.patch(existing._id, {
      dataRevision: existing.dataRevision + 1,
      updatedAt: now,
    });
    return;
  }

  await ctx.db.insert("dataRevisions", {
    key: "global",
    dataRevision: 1,
    updatedAt: now,
  });
}

/*
 * Read access
 * -----------
 * LEFT PUBLIC (optional readSecret): list. The shipped Masjidly iOS and Android
 * apps call mosques:list directly with no secret (mwijanarko1/masjidly
 * ConvexPrayerRepository.swift line 18, ConvexPrayerRepository.kt line 31).
 * LOCKED (readSecret required): listByCity, listCities. No external client
 * calls them.
 */
export const list = query({
  args: { readSecret: v.optional(v.string()) },
  handler: async (ctx, args) => {
    checkOptionalReadSecret(args.readSecret);
    const mosques = await ctx.db.query("mosques").collect();
    return sortMosques(mosques.map(mosqueResponse));
  },
});

export const listByCity = query({
  args: { citySlug: v.string(), readSecret: v.optional(v.string()) },
  handler: async (ctx, args) => {
    requireReadSecret(args.readSecret);
    const citySlug = normalizeCitySlug(args.citySlug);
    const mosques = await ctx.db.query("mosques").collect();

    return sortMosques(
      mosques
        .map(mosqueResponse)
        .filter((m) => m.citySlug === citySlug)
    );
  },
});

export const listCities = query({
  args: { readSecret: v.optional(v.string()) },
  handler: async (ctx, args) => {
    requireReadSecret(args.readSecret);
    const storedCities = await ctx.db.query("cities").collect();
    const bySlug = new Map();

    for (const city of storedCities) {
      bySlug.set(city.slug, city);
    }

    const mosques = await ctx.db.query("mosques").collect();
    for (const mosque of mosques) {
      const m = mosqueResponse(mosque);
      if (!bySlug.has(m.citySlug)) {
        bySlug.set(m.citySlug, {
          slug: m.citySlug,
          name: m.cityName,
          countryCode: m.countryCode,
          countryName: m.countryName,
          timezone: m.timezone,
        });
      }
    }

    return Array.from(bySlug.values()).sort((a, b) => {
      const country = a.countryName.localeCompare(b.countryName);
      if (country !== 0) return country;
      return a.name.localeCompare(b.name);
    });
  },
});

export const upsertCity = mutation({
  args: {
    slug: v.string(),
    name: v.string(),
    region: v.optional(v.string()),
    countryCode: v.string(),
    countryName: v.string(),
    timezone: v.string(),
    lat: v.optional(v.number()),
    lng: v.optional(v.number()),
    adminSecret: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { adminSecret, ...data } = args;
    requireAdmin(adminSecret);
    const slug = normalizeCitySlug(data.slug);
    const existing = await ctx.db
      .query("cities")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();

    const doc = { ...data, slug };
    if (existing) {
      await ctx.db.patch(existing._id, doc);
      await bumpDataRevision(ctx);
      return { updated: existing._id };
    }

    const inserted = await ctx.db.insert("cities", doc);
    await bumpDataRevision(ctx);
    return { inserted };
  },
});

export const mosqueSeedFields = {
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
};

/** Shared implementation; callers must authenticate before invoking. */
export async function writeMosqueSeed(ctx, data) {
  const existing = await ctx.db
    .query("mosques")
    .withIndex("by_slug", (q) => q.eq("slug", data.slug))
    .unique();

  const citySlug = data.citySlug ? normalizeCitySlug(data.citySlug) : DEFAULT_CITY.slug;
  const doc = {
    id: data.id,
    name: data.name,
    address: data.address,
    lat: data.lat,
    lng: data.lng,
    slug: data.slug,
    citySlug,
    cityName: data.cityName ?? DEFAULT_CITY.name,
    countryCode: data.countryCode ?? DEFAULT_CITY.countryCode,
    countryName: data.countryName ?? DEFAULT_CITY.countryName,
    timezone: data.timezone ?? DEFAULT_CITY.timezone,
    website: data.website,
    isHidden: data.isHidden ?? false,
    // An omitted kind must not demote a stored "city" calendar to a mosque.
    kind: data.kind ?? (existing?.kind === "city" ? "city" : "mosque"),
    updatedAt: Date.now(),
  };

  if (existing) {
    const keys = [
      "id",
      "name",
      "address",
      "lat",
      "lng",
      "slug",
      "citySlug",
      "cityName",
      "countryCode",
      "countryName",
      "timezone",
      "website",
      "isHidden",
      "kind",
    ];
    const unchanged = keys.every(
      (key) => JSON.stringify(existing[key] ?? null) === JSON.stringify(doc[key] ?? null),
    );
    if (unchanged) {
      // Skip timestamp/revision bumps when registry payload is identical (#192).
      return { unchanged: existing._id };
    }
    await ctx.db.patch(existing._id, doc);
    await bumpDataRevision(ctx);
    return { updated: existing._id };
  }

  const inserted = await ctx.db.insert("mosques", doc);
  await bumpDataRevision(ctx);
  return { inserted };
}

export const upsert = mutation({
  args: {
    ...mosqueSeedFields,
    adminSecret: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { adminSecret, ...data } = args;
    requireAdmin(adminSecret);
    return writeMosqueSeed(ctx, data);
  },
});

export const removeBySlug = mutation({
  args: {
    slug: v.string(),
    adminSecret: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { adminSecret, slug } = args;
    requireAdmin(adminSecret);
    const existing = await ctx.db
      .query("mosques")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();

    if (!existing) {
      return { deleted: false, reason: "not_found" };
    }

    await ctx.db.delete(existing._id);
    await bumpDataRevision(ctx);
    return { deleted: true };
  },
});
