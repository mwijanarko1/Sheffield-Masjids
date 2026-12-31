import { action, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { mosqueSeedFields, writeMosqueSeed } from "./mosques";
import { monthlySeedFields, writeMonthlySeed } from "./seed";
import { findSuspiciousMonthlyTimes } from "../scripts/lib/monthly-times-guard";
import {
  assertNoCoverageLoss, assertNewCityIdentity, assertSeedRegistryIdentity, assertUniqueCityRegistryIdentity,
  checkedCityMonth, checkedMonth, checkedMosque, requireSeedIdentity,
  SEED_ACTOR, SEED_ACTOR_ID, SEED_PROD, SEED_REPO, SEED_WORKFLOW,
  validateSeedTargets,
} from "./lib/cloudSeedPolicy";

type SeedFile = {
  mosqueSlug:string; month:string; year:number; monthDisplay:string;
  prayerTimes:ReturnType<typeof checkedMonth>["prayer_times"];
  iqamahTimes:ReturnType<typeof checkedMonth>["iqamah_times"];
  jummahIqamah:string;
};
type SeedEntry = { mosque:ReturnType<typeof checkedMosque>; files:SeedFile[] };

async function githubJson(path: string) {
  const response = await fetch("https://api.github.com/repos/" + SEED_REPO + "/" + path, {
    headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
    redirect: "error",
  });
  if (!response.ok) throw new Error("GitHub verification unavailable: HTTP " + response.status);
  return response.json();
}

async function confirmGitHub(sha: string, runId: string) {
  const [branch, runs, run] = await Promise.all([
    githubJson("branches/main"),
    githubJson("actions/workflows/deploy.yml/runs?head_sha=" + sha + "&event=push&per_page=20"),
    githubJson("actions/runs/" + runId),
  ]);
  if (branch.commit?.sha !== sha ||
      !runs.workflow_runs?.some((r: {head_sha: string; head_branch: string; conclusion: string}) =>
        r.head_sha === sha && r.head_branch === "main" && r.conclusion === "success") ||
      run.head_sha !== sha || run.head_branch !== "main" || run.event !== "workflow_dispatch" ||
      run.path !== SEED_WORKFLOW || run.status !== "in_progress" ||
      run.actor?.login !== SEED_ACTOR || String(run.actor?.id) !== SEED_ACTOR_ID ||
      run.triggering_actor?.login !== SEED_ACTOR || String(run.triggering_actor?.id) !== SEED_ACTOR_ID) {
    throw new Error("Seed run is not the active authorized dispatch for deployed main");
  }
}

async function rawJson(sha: string, relative: string, maxBytes: number, allowMissing = false) {
  const response = await fetch("https://raw.githubusercontent.com/" + SEED_REPO + "/" + sha + "/" + relative, {redirect:"error"});
  if (allowMissing && response.status === 404) return null;
  if (!response.ok) throw new Error("Published repository source not accessible: HTTP " + response.status);
  const body = await response.text();
  if (body.length > maxBytes) throw new Error("Source exceeds bounded size");
  return JSON.parse(body);
}

export const run = action({
  args: {
    sha:v.string(), year:v.number(), probe:v.boolean(),
    targets:v.array(v.object({slug:v.string(),months:v.array(v.string())})),
  },
  handler: async (ctx,args): Promise<{probe:boolean;mosques:number;months:number;days:number}> => {
    validateSeedTargets(args.year,args.targets);
    const runId = requireSeedIdentity(await ctx.auth.getUserIdentity(),args.sha,process.env.CONVEX_CLOUD_URL);
    await confirmGitHub(args.sha,runId);
    const registry = await rawJson(args.sha,"public/data/mosques.json",2_000_000);
    const coverage = await rawJson(args.sha,"public/data/timetable-coverage.json",10000);
    if (!Array.isArray(registry?.mosques)) throw new Error("Invalid published registry");
    const entries:SeedEntry[]=[];
    // Only read registry and exact yearly data from the authenticated workflow's
    // immutable main commit. The caller cannot supply a payload, URL or file path.
    for (const target of args.targets) {
      const matches = registry.mosques.filter((m:{slug?:string})=>m.slug===target.slug);
      if (matches.length!==1) throw new Error("Registry entry missing or duplicated");
      const mosque=checkedMosque(matches[0],target.slug,true);
      assertUniqueCityRegistryIdentity(mosque,registry.mosques);
      const base="public/data/mosques/"+mosque.countryCode.toLowerCase()+"/"+mosque.citySlug+"/"+mosque.slug;
      const files:SeedFile[]=[];
      for (const month of target.months) {
        let data=await rawJson(args.sha,base+"/"+args.year+"/"+month+".json",80_000,true);
        if (mosque.kind!=="city" && data===null && Array.isArray(coverage?.yearlessYears) &&
            coverage.yearlessYears.length===1 && coverage.yearlessYears[0]===args.year) {
          data=await rawJson(args.sha,base+"/"+month+".json",80_000);
        }
        const checked=(mosque.kind==="city" ? checkedCityMonth : checkedMonth)(data,args.year,month);
        if(findSuspiciousMonthlyTimes(checked).length) throw new Error("Suspicious repository timetable");
        files.push({mosqueSlug:mosque.slug,month,year:args.year,monthDisplay:checked.month,
          prayerTimes:checked.prayer_times,iqamahTimes:checked.iqamah_times,jummahIqamah:checked.jummah_iqamah});
      }
      entries.push({mosque,files});
    }
    const result={probe:args.probe,mosques:entries.length,months:entries.reduce((n,e)=>n+e.files.length,0),
      days:entries.reduce((n,e)=>n+e.files.reduce((m,f)=>m+f.prayerTimes.length,0),0)};
    if (args.probe) return result;
    await confirmGitHub(args.sha,runId);
    // A single internal transaction validates live identity/coverage before
    // any writes. It is not callable by a public client.
    await ctx.runMutation(internal.cloudSeed.writeVerifiedBatch,{entries,runId});
    return result;
  },
});

export const writeVerifiedBatch = internalMutation({
  args: {
    entries: v.array(v.object({mosque:v.object(mosqueSeedFields), files:v.array(v.object(monthlySeedFields))})),
    runId:v.string(),
  },
  handler: async (ctx,{entries,runId})=>{
    if (process.env.CONVEX_CLOUD_URL!==SEED_PROD || !/^\d+$/.test(runId) ||
        entries.length<1 || entries.length>10) throw new Error("Invalid internal seed batch");
    const year=entries[0].files[0]?.year;
    if (year === undefined) throw new Error("Seed batch has no files");
    validateSeedTargets(year,entries.map(e=>({slug:e.mosque.slug,months:e.files.map(f=>f.month)})));
    const newCities = new Set<string>();
    for (const {mosque,files} of entries) {
      const checked=checkedMosque(mosque,mosque.slug,true);
      const old=await ctx.db.query("mosques").withIndex("by_slug",q=>q.eq("slug",mosque.slug)).unique();
      if (checked.kind==="city" && !old) {
        const byId=await ctx.db.query("mosques").withIndex("by_mosque_id",q=>q.eq("id",checked.id)).first();
        const citySlugCollision=await ctx.db.query("mosques").withIndex("by_city_slug",q=>q.eq("citySlug",checked.citySlug))
          .filter(q=>q.and(q.eq(q.field("kind"),"city"),q.eq(q.field("countryCode"),checked.countryCode))).first();
        const orphan=await ctx.db.query("monthlyPrayerTimes").withIndex("by_mosque_month_year",q=>q.eq("mosqueSlug",checked.slug)).first();
        assertNewCityIdentity(checked,Boolean(byId || citySlugCollision),Boolean(orphan));
        newCities.add(mosque.slug);
      } else {
        assertSeedRegistryIdentity(checked,old);
      }
      for (const f of files) {
        if (f.mosqueSlug!==mosque.slug || f.year!==year) throw new Error("Seed file identity mismatch");
        const data=(checked.kind==="city" ? checkedCityMonth : checkedMonth)({
          month:f.monthDisplay,prayer_times:f.prayerTimes,iqamah_times:f.iqamahTimes,jummah_iqamah:f.jummahIqamah,
        },f.year,f.month);
        if(findSuspiciousMonthlyTimes(data).length) throw new Error("Suspicious repository timetable");
        const prior=await ctx.db.query("monthlyPrayerTimes").withIndex("by_mosque_month_year",q=>
          q.eq("mosqueSlug",mosque.slug).eq("month",f.month).eq("year",f.year)).unique();
        if (checked.kind==="city" && prior?.jummahIqamah) throw new Error("Refusing loss of existing Jumu'ah coverage");
        assertNoCoverageLoss(f,prior);
      }
    }
    for (const {mosque,files} of entries) {
      // Existing city metadata is immutable. New cities are inserted only
      // after the entire batch passes collision, identity and timetable checks.
      if (mosque.kind!=="city" || newCities.has(mosque.slug)) await writeMosqueSeed(ctx,mosque);
      for (const f of files) await writeMonthlySeed(ctx,f,"cloud-seed-"+runId+"-"+mosque.slug,mosque.kind!=="city");
    }
  },
});
