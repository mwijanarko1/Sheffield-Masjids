import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SEED_ACTOR, SEED_ACTOR_ID, SEED_ISSUER, SEED_OWNER_ID, SEED_PROD, SEED_REPO,
  SEED_REPO_ID, SEED_WORKFLOW, requireSeedIdentity, validateSeedTargets, checkedMosque,
  checkedMonth, checkedCityMonth, assertNoCoverageLoss, assertSeedRegistryIdentity, assertNewCityIdentity,
  assertUniqueCityRegistryIdentity, requireExpectedSeedSha,
} from "./cloudSeedPolicy.ts";
const sha="a".repeat(40);
test("optional pinned relay SHA must match the actual checked out commit exactly",()=>{
  assert.doesNotThrow(()=>requireExpectedSeedSha(undefined,sha));
  assert.doesNotThrow(()=>requireExpectedSeedSha("",sha));
  assert.doesNotThrow(()=>requireExpectedSeedSha(sha,sha));
  assert.throws(()=>requireExpectedSeedSha("b".repeat(40),sha));
  assert.throws(()=>requireExpectedSeedSha("main",sha));
});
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
test("existing city updates cannot create or change city registry records",()=>{
  const city={id:"test",slug:"test",name:"Test",address:"123 Main St",lat:1,lng:2,
    citySlug:"city",cityName:"City",countryCode:"US",countryName:"United States",timezone:"America/New_York",
    website:"https://example.com/timetable",isHidden:false,kind:"city"} as const;
  assert.throws(()=>checkedMosque(city,"test"));
  const next=checkedMosque(city,"test",true);
  assert.throws(()=>checkedMosque({...city,isHidden:true},"test",true));
  assert.doesNotThrow(()=>assertSeedRegistryIdentity(next,city));
  assert.throws(()=>assertSeedRegistryIdentity(next,null),/Live city identity mismatch/);
  assert.throws(()=>assertSeedRegistryIdentity(next,{...city,kind:"mosque"}));
  assert.throws(()=>assertSeedRegistryIdentity(next,{...city,kind:undefined}));
  assert.throws(()=>assertSeedRegistryIdentity(next,{...city,isHidden:true}));
  for(const key of ["id","slug","name","address","lat","lng","citySlug","cityName","countryCode","countryName","timezone","website"] as const) {
    assert.throws(()=>assertSeedRegistryIdentity(next,{...city,[key]:undefined}),key);
  }
  assert.throws(()=>assertSeedRegistryIdentity({...next,kind:"mosque"},city),/Live mosque identity mismatch/);
  assert.doesNotThrow(()=>assertSeedRegistryIdentity({...next,kind:"mosque"},null));
});
test("only canonical, source-backed, visible new city rows without collisions can be inserted",()=>{
  const city={id:"test-mosques",slug:"test-mosques",name:"Test Prayer Times",address:"Test, US",lat:1,lng:2,
    citySlug:"test",cityName:"Test",countryCode:"US",countryName:"United States",timezone:"America/New_York",
    website:"https://example.com/timetable",isHidden:false,kind:"city"} as const;
  assert.doesNotThrow(()=>assertNewCityIdentity(city,false));
  assert.throws(()=>assertNewCityIdentity(city,true));
  assert.throws(()=>assertNewCityIdentity(city,false,true));
  assert.throws(()=>assertNewCityIdentity({...city,isHidden:true},false));
  assert.throws(()=>assertNewCityIdentity({...city,isHidden:undefined},false));
  assert.throws(()=>assertNewCityIdentity({...city,kind:"mosque"},false));
  assert.throws(()=>assertNewCityIdentity({...city,id:"different"},false));
  assert.throws(()=>assertNewCityIdentity({...city,citySlug:"different"},false));
  assert.throws(()=>assertNewCityIdentity({...city,website:"javascript:alert(1)"},false));
  assert.throws(()=>assertNewCityIdentity({...city,website:"https://user:pass@example.com"},false));
  assert.throws(()=>assertNewCityIdentity({...city,website:undefined},false));
  assert.doesNotThrow(()=>assertUniqueCityRegistryIdentity(city,[city]));
  assert.throws(()=>assertUniqueCityRegistryIdentity(city,[city,{...city,slug:"another"}]));
  assert.throws(()=>assertUniqueCityRegistryIdentity(city,[city,{...city,id:"another",slug:"another"}]));
});
test("city timetable requires every day with valid ordered local adhan times and no congregation data",()=>{
  const day={date:1,fajr:"06:00",shurooq:"08:00",dhuhr:"12:00",asr:"14:00",maghrib:"16:00",isha:"18:00"};
  const days=Array.from({length:31},(_,i)=>({...day,date:i+1}));
  const month={month:"JANUARY",prayer_times:days,iqamah_times:[],jummah_iqamah:""};
  assert.doesNotThrow(()=>checkedCityMonth(month,2027,"january"));
  assert.throws(()=>checkedCityMonth({...month,prayer_times:days.slice(1)},2027,"january"),/complete adhan-only/);
  assert.throws(()=>checkedCityMonth({...month,prayer_times:[{...day,fajr:"7:99"},...days.slice(1)]},2027,"january"),/Invalid city adhan/);
  assert.throws(()=>checkedCityMonth({...month,prayer_times:[{...day,fajr:"08:01"},...days.slice(1)]},2027,"january"),/Invalid city adhan/);
  assert.throws(()=>checkedCityMonth({...month,jummah_iqamah:"12:30"},2027,"january"),/complete adhan-only/);
  const iqamah={date_range:"1",fajr:"06:30",dhuhr:"12:10",asr:"14:10",isha:"18:10"};
  assert.throws(()=>checkedCityMonth({...month,iqamah_times:[iqamah]},2027,"january"),/complete adhan-only/);
});
test("cannot silently lose existing exact-year adhan or iqamah days",()=>{
  const old={prayerTimes:[{date:1},{date:2}],iqamahTimes:[{date_range:"1-2"}]};
  assert.throws(()=>assertNoCoverageLoss({prayerTimes:[{date:1}],iqamahTimes:[{date_range:"1"}]},old));
  assert.throws(()=>assertNoCoverageLoss({prayerTimes:old.prayerTimes,iqamahTimes:[{date_range:"1"}]},old));
  assert.doesNotThrow(()=>assertNoCoverageLoss(old,old));
});
