import { execFileSync } from "node:child_process";
import { ConvexHttpClient } from "convex/browser";
import { makeFunctionReference } from "convex/server";
import { makePlan, verifyMain, verifyExact, refuseCoverageLoss } from "./cloud-seed.mjs";
import { assertNewCityIdentity, assertSeedRegistryIdentity, requireExpectedSeedSha, SEED_ACTOR, SEED_AUDIENCE, SEED_PROD, SEED_REPO } from "../convex/lib/cloudSeedPolicy.ts";

const sha=execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();
requireExpectedSeedSha(process.env.SEED_EXPECTED_SHA,sha);
const plan=makePlan(process.cwd(),{slugs:process.env.SEED_SLUGS,year:process.env.SEED_YEAR,
  months:process.env.SEED_MONTHS,sha,allowCities:true});
const targets=plan.entries.map(({mosque,files})=>({slug:mosque.slug,months:files.map(f=>f.month)}));
const probe=process.env.SEED_MODE==="identity-test";

async function main() {
  if (process.env.GITHUB_ACTIONS!=="true" || process.env.GITHUB_REPOSITORY!==SEED_REPO ||
      process.env.GITHUB_ACTOR!==SEED_ACTOR || process.env.GITHUB_TRIGGERING_ACTOR!==SEED_ACTOR ||
      !["identity-test","production"].includes(process.env.SEED_MODE)) throw new Error("Unexpected dispatch");
  await verifyMain(sha);
  const reader=new ConvexHttpClient(SEED_PROD);
  const query=(name,args)=>reader.query(makeFunctionReference(name),args);
  const exact=(slug,month,year)=>query("prayerTimes:getMonthly",{mosqueSlug:slug,month,year,exactYear:true});
  if (!probe) {
    const liveCities=plan.entries.some(({mosque})=>mosque.kind==="city") ? await query("mosques:list",{}) : [];
    for (const {mosque,files} of plan.entries) {
      if(mosque.kind==="city") {
        const priorCity=liveCities.find(m=>m.slug===mosque.slug) ?? null;
        if(priorCity) assertSeedRegistryIdentity(mosque,priorCity);
        else assertNewCityIdentity(mosque,liveCities.some(m=>m.id===mosque.id ||
          (m.kind==="city" && m.citySlug===mosque.citySlug && m.countryCode===mosque.countryCode)));
      }
      for (const {month,days} of files) {
        const prior=await exact(mosque.slug,month,plan.year);
        if(mosque.kind==="city" && prior?.jummah_iqamah) throw new Error("Refusing loss of existing Jumu'ah coverage");
        refuseCoverageLoss(days,prior,plan.year,month);
      }
    }
  }
  // Request a fresh, audience-bound ephemeral workload token just before use.
  // Never log the token, GitHub response body or authenticated request arguments.
  if (!process.env.ACTIONS_ID_TOKEN_REQUEST_URL || !process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN) throw new Error("OIDC unavailable");
  const url=new URL(process.env.ACTIONS_ID_TOKEN_REQUEST_URL);url.searchParams.set("audience",SEED_AUDIENCE);
  const tokenResponse=await fetch(url,{headers:{Authorization:"Bearer "+process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN},redirect:"error"});
  if(!tokenResponse.ok) throw new Error("OIDC token request failed");
  const {value:token}=await tokenResponse.json();
  if(typeof token!=="string" || !token) throw new Error("Missing token");
  // GitHub will redact the token if an unexpected dependency prints it.
  console.log("::add-mask::"+token);
  const writer=new ConvexHttpClient(SEED_PROD);
  writer.setAuth(token);
  const result=await writer.action(makeFunctionReference("cloudSeed:run"),{sha,year:plan.year,probe,targets});
  console.log(JSON.stringify(result));
  if(result.probe!==probe || result.mosques!==plan.entries.length ||
      result.months!==plan.entries.reduce((n,e)=>n+e.files.length,0)) throw new Error("Unexpected server seed result");
  if(probe) {console.log("Verified ephemeral identity and published data; no production writes.");return;}
  for (const {mosque,files} of plan.entries) {
    for (const {month,data} of files) {
      verifyExact(data,await exact(mosque.slug,month,plan.year));
      console.log("Verified "+mosque.slug+"/"+plan.year+"/"+month+": "+data.prayer_times.length+" days");
    }
  }
  const live=await query("mosques:list",{});
  for(const {mosque} of plan.entries) {
    const actual=live.find(m=>m.slug===mosque.slug);
    if(!actual || actual.isHidden || Object.keys(mosque).some(k=>JSON.stringify(actual[k])!==JSON.stringify(mosque[k]))) throw new Error("Registry mismatch");
  }
  console.log("All selected exact-year data and registry entries verified.");
}
main().catch(error=>{
  // Convex-auth errors return a generic client message, but never print the
  // token or full response. User can inspect the last verified step.
  console.error("Seed stopped: "+(error instanceof Error ? error.message.split("\n")[0].slice(0,200) : "unknown error"));
  process.exitCode=1;
});
