import { readFileSync } from "node:fs";
import { sign } from "node:crypto";
import { pathToFileURL } from "node:url";
import { makePlan, verifyMain } from "./cloud-seed.mjs";
import { SEED_REPO, SEED_OWNER_ID, SEED_ACTOR, SEED_ACTOR_ID, SEED_MONTHS, SEED_WORKFLOW, validateSeedTargets } from "../convex/lib/cloudSeedPolicy.ts";

export const CONTROL_ISSUE = 489;
export function parseDispatch(event, env) {
  if (env.GITHUB_ACTIONS !== "true" || env.GITHUB_REPOSITORY !== SEED_REPO ||
      env.GITHUB_REF !== "refs/heads/main" || env.GITHUB_EVENT_NAME !== "issue_comment" ||
      event.action !== "created" || event.repository?.full_name !== SEED_REPO ||
      String(event.repository?.owner?.id) !== SEED_OWNER_ID || event.issue?.number !== CONTROL_ISSUE ||
      event.issue?.pull_request || event.comment?.author_association !== "OWNER" ||
      event.sender?.login !== "mwijanarko1" || String(event.sender?.id) !== SEED_OWNER_ID ||
      event.comment?.user?.login !== "mwijanarko1" || String(event.comment?.user?.id) !== SEED_OWNER_ID) {
    throw new Error("Unauthorized dispatch");
  }
  const match = /^masjidly-seed ([a-f0-9]{40}) (202[6-8]) ([a-z]+(?:,[a-z]+)*) ([a-z0-9-]+(?:,[a-z0-9-]+)*) (production|identity-test)$/.exec(event.comment.body);
  if (!match || match[0] !== event.comment.body || match[1] !== env.GITHUB_SHA) throw new Error("Invalid or stale seed command");
  const [, sha, year, months, slugs, mode] = match;
  const selected = months.split(",");
  if (!selected.every(m => SEED_MONTHS.includes(m))) throw new Error("Invalid month");
  validateSeedTargets(Number(year), slugs.split(",").map(slug => ({slug, months:selected})));
  return {sha, year, months, slugs, mode};
}

const api = "https://api.github.com";
function headers(token) {
  return {Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28","Content-Type":"application/json"};
}
async function request(path, token, method="GET", body) {
  const response=await fetch(api+path,{method,headers:headers(token),redirect:"error",body:body===undefined?undefined:JSON.stringify(body)});
  if (!response.ok) throw new Error("GitHub request failed: "+response.status);
  return response.status === 204 ? null : await response.json();
}
function appJwt(appId,key) {
  if(!/^\d+$/.test(appId ?? "") || !key) throw new Error("Missing scoped app configuration");
  const now=Math.floor(Date.now()/1000);
  const enc=x=>Buffer.from(JSON.stringify(x)).toString("base64url");
  const token=enc({alg:"RS256",typ:"JWT"})+"."+enc({iat:now-30,exp:now+300,iss:appId});
  return token+"."+sign("RSA-SHA256",Buffer.from(token),key).toString("base64url");
}
async function main() {
  const input=parseDispatch(JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,"utf8")),process.env);
  await verifyMain(input.sha);
  makePlan(process.cwd(),{...input,allowCities:true});
  const workflowPath="/repos/"+SEED_REPO+"/actions/workflows/"+SEED_WORKFLOW.split("/").at(-1);
  const runs=await request(workflowPath+"/runs?per_page=50",process.env.GITHUB_TOKEN);
  if(runs.workflow_runs.some(run=>run.status!=="completed")) throw new Error("Existing autonomous seed run has not completed");
  const jwt=appJwt(process.env.CLARA_SEED_APP_ID,process.env.CLARA_SEED_APP_PRIVATE_KEY);
  const installation=await request("/repos/"+SEED_REPO+"/installation",jwt);
  if(!Number.isSafeInteger(installation.id) || String(installation.account?.id)!==SEED_OWNER_ID) throw new Error("Unexpected app installation");
  const minted=await request("/app/installations/"+installation.id+"/access_tokens",jwt,"POST",{
    repositories:[SEED_REPO.split("/")[1]], permissions:{actions:"write"},
  });
  if(typeof minted.token!=="string" || !minted.token) throw new Error("No scoped installation token");
  try {
    if(minted.permissions?.actions!=="write" || Object.entries(minted.permissions).some(([k,v])=>k!=="actions" && !(k==="metadata"&&v==="read"))) {
      throw new Error("Unexpected installation token permissions");
    }
    await verifyMain(input.sha);
    const {year,months,slugs,mode}=input;
    await request(workflowPath+"/dispatches",minted.token,"POST",{ref:"main",inputs:{year,months,slugs,mode,expected_sha:input.sha}});
    const previousIds=new Set(runs.workflow_runs.map(run=>run.id));
    // Keep this serialized relay occupied until GitHub makes the newly
    // dispatched run visible. If status is uncertain, do not redispatch.
    for(let attempt=0;attempt<15;attempt++){
      const current=await request(workflowPath+"/runs?per_page=50",process.env.GITHUB_TOKEN);
      const run=current.workflow_runs.find(r=>!previousIds.has(r.id) &&
        r.event==="workflow_dispatch" && r.head_sha===input.sha &&
        r.actor?.login===SEED_ACTOR && String(r.actor?.id)===SEED_ACTOR_ID);
      if(run && Number.isSafeInteger(run.id)) {
        console.log("Accepted scoped seed dispatch run "+run.id+". Wait for it to complete.");
        return;
      }
      await new Promise(resolve=>setTimeout(resolve,2000));
    }
    throw new Error("Dispatch accepted but run not yet confirmed");
  } finally {
    await request("/installation/token",minted.token,"DELETE");
  }
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) main().catch(()=>{
  // Never echo arbitrary comment text, environment values, HTTP responses, or
  // exception objects, which may contain secrets. Inspect workflow status.
  console.error("Scoped seed relay refused or failed. Check existing runs before retrying.");
  process.exitCode=1;
});
