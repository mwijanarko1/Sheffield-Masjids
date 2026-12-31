import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { makePlan, verifyExact, refuseCoverageLoss } from "./cloud-seed.mjs";
const sha = "a".repeat(40);
const registry = {id:"test-mosque",slug:"test-mosque",name:"Test Mosque",address:"Test",lat:52,lng:0,citySlug:"test",cityName:"Test",countryCode:"GB",countryName:"United Kingdom"};
const row = date => ({date,fajr:"06:00",shurooq:"08:00",dhuhr:"12:00",asr:"14:00",maghrib:"16:00",isha:"18:00"});
const data = (...days) => ({month:"JANUARY",prayer_times:days.map(row),iqamah_times:[],jummah_iqamah:""});
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(),"cloud-seed-"));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const put = (path, value) => { const file = join(root,path); mkdirSync(dirname(file),{recursive:true}); writeFileSync(file,JSON.stringify(value)); };
  put("public/data/mosques.json",{mosques:[registry]});
  put("public/data/timetable-coverage.json",{yearlessYears:[2026]});
  const month = (year,value) => put(`public/data/mosques/gb/test/test-mosque/${year ? year+"/" : ""}january.json`,value);
  const plan = (year,months="january",slugs="test-mosque",allowCities=false) => makePlan(root,{slugs,year,months,sha,allowCities});
  return {month,plan,put};
}
test("partial exact-year plan preserves the intended dates",t=>{
  const {month,plan}=fixture(t); month("2027",data(3,4));
  assert.deepEqual(plan("2027").entries[0].files[0].days.adhan,[3,4]);
  assert.equal(plan("2027","").entries[0].files.length,1);
});
test("prior-year files cannot satisfy a later seed; 2026 yearless is valid",t=>{
  const {month,plan}=fixture(t); month("",data(1));
  assert.equal(plan("2026").entries[0].files[0].data.prayer_times.length,1);
  assert.throws(()=>plan("2027"),/exact-year file missing/);
  assert.throws(()=>plan("2027",""),/no exact-year months/);
});
test("city preflight requires explicit opt-in, explicit month and a dated full adhan-only file",t=>{
  const {month,plan,put}=fixture(t);
  put("public/data/mosques.json",{mosques:[{...registry,kind:"city"}]});
  const full=data(...Array.from({length:31},(_,i)=>i+1));
  month("",full);
  assert.throws(()=>plan("2026"),/registry entry/);
  assert.throws(()=>plan("2026","january","test-mosque",true),/exact-year file missing/);
  month("2027",data(1));
  assert.throws(()=>plan("2027","january","test-mosque",true),/complete adhan-only/);
  month("2027",full);
  assert.throws(()=>plan("2027","","test-mosque",true),/explicit month/);
  assert.equal(plan("2027","january","test-mosque",true).entries[0].files[0].days.adhan.length,31);
});
test("reject missing selected month, unexpected slug, injections and duplicate days",t=>{
  const {month,plan}=fixture(t); month("2027",data(1));
  assert.throws(()=>plan("2027","january,february"),/exact-year file missing/);
  assert.throws(()=>plan("2027","january","missing"),/registry entry/);
  assert.throws(()=>plan("2027","january","../secrets"),/Invalid slugs/);
  month("2027",data(1,1)); assert.throws(()=>plan("2027"),/duplicate/);
});
test("verifier requires identical exact-year result, not a row count",()=>{
  assert.doesNotThrow(()=>verifyExact(data(3,4),data(3,4)));
  assert.throws(()=>verifyExact(data(3,4),null),/Exact-year/);
  assert.throws(()=>verifyExact(data(3,4),data(1,2)),/Exact-year/);
});
test("refuses to overwrite existing month with missing days",()=>{
  assert.throws(()=>refuseCoverageLoss({adhan:[1],iqamah:[]},data(1,2),2027,"january"),/fewer covered days/);
  assert.doesNotThrow(()=>refuseCoverageLoss({adhan:[1,2],iqamah:[]},data(1),2027,"january"));
});
