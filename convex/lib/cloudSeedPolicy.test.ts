import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SEED_ACTOR, SEED_ACTOR_ID, SEED_ISSUER, SEED_OWNER_ID, SEED_PROD, SEED_REPO,
  SEED_REPO_ID, SEED_WORKFLOW, requireSeedIdentity, validateSeedTargets, checkedMosque,
  checkedMonth, assertNoCoverageLoss,
} from "./cloudSeedPolicy.ts";
const sha="a".repeat(40);
const approved={issuer:SEED_ISSUER,repository:SEED_REPO,repository_id:SEED_REPO_ID,
  repository_owner_id:SEED_OWNER_ID,actor:SEED_ACTOR,actor_id:SEED_ACTOR_ID,
  event_name:"workflow_dispatch",ref:"refs/heads/main",
  workflow_ref:SEED_REPO+"/"+SEED_WORKFLOW+"@refs/heads/main",sha,workflow_sha:sha,run_id:"123"};
test("only exact GitHub workflow, bot, repo and current production deployment are trusted",()=>{
  assert.equal(requireSeedIdentity(approved,sha,SEED_PROD),"123");
  assert.throws(()=>requireSeedIdentity(null,sha,SEED_PROD));
  assert.throws(()=>requireSeedIdentity(approved,sha,"https://dev.convex.cloud"));
  for(const field of Object.keys(approved)) {
    assert.throws(()=>requireSeedIdentity({...approved,[field]:"wrong"},sha,SEED_PROD),field);
  }
  assert.throws(()=>requireSeedIdentity(approved,"b".repeat(40),SEED_PROD));
});
test("only bounded unique exact-year targets; no hidden cities or path traversal",()=>{
  assert.doesNotThrow(()=>validateSeedTargets(2027,[{slug:"test-mosque",months:["january"]}]));
  for(const bad of [
    [{slug:"../test",months:["january"]}],
    [{slug:"test",months:["../data"]}],
    [{slug:"test",months:["january","january"]}],
    [{slug:"test",months:["january"]},{slug:"test",months:["january"]}],
    [],
  ]) assert.throws(()=>validateSeedTargets(2027,bad));
  assert.throws(()=>validateSeedTargets(2029,[{slug:"test",months:["january"]}]));
  const m={id:"test",slug:"test",name:"Test",address:"123 Main St",lat:1,lng:2,citySlug:"city",cityName:"City",countryCode:"US",countryName:"United States",timezone:"America/New_York"};
  assert.doesNotThrow(()=>checkedMosque(m,"test"));
  assert.throws(()=>checkedMosque({...m,isHidden:true},"test"));
  assert.throws(()=>checkedMosque({...m,kind:"city"},"test"));
  assert.throws(()=>checkedMosque({...m,citySlug:"../escape"},"test"));
  assert.throws(()=>checkedMosque({...m,adminSecret:"abc"},"test"));
});
test("monthly shape rejects duplicate/invalid dates and unknown fields",()=>{
  const day={date:1,fajr:"06:00",shurooq:"08:00",dhuhr:"12:00",asr:"14:00",maghrib:"16:00",isha:"18:00"};
  const x={month:"JANUARY",prayer_times:[day],iqamah_times:[],jummah_iqamah:""};
  assert.doesNotThrow(()=>checkedMonth(x,2027,"january"));
  assert.throws(()=>checkedMonth({...x,prayer_times:[day,day]},2027,"january"));
  assert.throws(()=>checkedMonth({...x,prayer_times:[{...day,date:32}]},2027,"january"));
  assert.throws(()=>checkedMonth({...x,adminSecret:"abc"},2027,"january"));
});
test("cannot silently lose existing exact-year adhan or iqamah days",()=>{
  const old={prayerTimes:[{date:1},{date:2}],iqamahTimes:[{date_range:"1-2"}]};
  assert.throws(()=>assertNoCoverageLoss({prayerTimes:[{date:1}],iqamahTimes:[{date_range:"1"}]},old));
  assert.throws(()=>assertNoCoverageLoss({prayerTimes:old.prayerTimes,iqamahTimes:[{date_range:"1"}]},old));
  assert.doesNotThrow(()=>assertNoCoverageLoss(old,old));
});
