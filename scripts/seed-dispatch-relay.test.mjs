import { test } from "node:test";
import assert from "node:assert/strict";
import { parseDispatch, CONTROL_ISSUE } from "./seed-dispatch-relay.mjs";
const sha="a".repeat(40);
const env={GITHUB_ACTIONS:"true",GITHUB_REPOSITORY:"mwijanarko1/Sheffield-Masjids",GITHUB_REF:"refs/heads/main",GITHUB_EVENT_NAME:"issue_comment",GITHUB_SHA:sha};
const owner={login:"mwijanarko1",id:172283261};
const event={action:"created",repository:{full_name:env.GITHUB_REPOSITORY,owner},issue:{number:CONTROL_ISSUE},sender:owner,
  comment:{user:owner,author_association:"OWNER",body:"masjidly-seed "+sha+" 2027 january abha-mosques production"}};
test("only the designated current-main owner-created control comment can dispatch",()=>{
  assert.equal(parseDispatch(event,env).slugs,"abha-mosques");
  for(const e of [{...event,action:"edited"},{...event,issue:{number:CONTROL_ISSUE+1}},
    {...event,issue:{number:CONTROL_ISSUE,pull_request:{}}},{...event,sender:{...owner,id:2}},
    {...event,comment:{...event.comment,user:{...owner,id:2}}},
    {...event,comment:{...event.comment,author_association:"MEMBER"}}]) assert.throws(()=>parseDispatch(e,env));
  assert.throws(()=>parseDispatch(event,{...env,GITHUB_REF:"refs/heads/other"}));
  assert.throws(()=>parseDispatch(event,{...env,GITHUB_SHA:"b".repeat(40)}));
});
test("strict bounded grammar rejects text, shell injection, duplicate and excessive targets",()=>{
  const body=event.comment.body;
  for(const b of [body+"\n",body+";whoami","prefix "+body,body.replace("january","../february"),
    body.replace("abha-mosques","abha-mosques,abha-mosques"),body.replace("abha-mosques",Array.from({length:11},(_,i)=>"city-"+i).join(",")),
    body.replace("2027","2030"),body.replace("production","admin")]) {
    assert.throws(()=>parseDispatch({...event,comment:{...event.comment,body:b}},env),b);
  }
});
