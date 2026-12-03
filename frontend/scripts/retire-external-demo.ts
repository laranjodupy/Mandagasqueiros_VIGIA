/** Retire only the named, disposable Stage 6 resources after operator validation. */
import {spawn} from 'node:child_process';
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
const privateDir=path.resolve('.env.etapa6'),report=path.resolve('../reports/etapa6-local');
const staging=JSON.parse(await readFile(path.join(privateDir,'staging.json'),'utf8')).directory;
const env=JSON.parse(await readFile(path.join(privateDir,'deployment-env.json'),'utf8'));
const cli=path.join(privateDir,'cli/node_modules/vercel/dist/vc.js');
const project='vigia-demo-etapa6';
const deployments=['dpl_2nGNXwvWdbQFnkTb5pkVn84h3sHg','dpl_EqZeyvfUutqEZonBXiHeLKP36pVG'];
const keys=['VIGIA_APP_ORIGIN','VIGIA_ASSIGNMENTS_JSON','VIGIA_AUTH_REDIS_TOKEN','VIGIA_AUTH_REDIS_URL','VIGIA_BACKEND_URL','VIGIA_DEMO_USERS_JSON','VIGIA_SESSION_SECRET','VIGIA_TUNNEL_PASSWORD','VIGIA_TUNNEL_USER'];
async function run(args:string[]){
  return new Promise<number>((resolve,reject)=>{
    const child=spawn(process.execPath,[cli,...args,'--cwd',staging,'--global-config',path.join(privateDir,'vercel-auth'),'--scope','madagasqueiros'],{windowsHide:true,stdio:['ignore','pipe','pipe']});
    // Provider output is deliberately discarded: no credentials or environment values in reports.
    child.stdout.resume();child.stderr.resume();child.once('error',()=>reject(Error('cli_start_failed')));child.once('exit',code=>resolve(code??1));
  });
}
async function redis(command:string[]){
  const response=await fetch(env.VIGIA_AUTH_REDIS_URL,{method:'POST',headers:{Authorization:`Bearer ${env.VIGIA_AUTH_REDIS_TOKEN}`,'Content-Type':'application/json'},body:JSON.stringify(command),signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw Error('redis_cleanup_http_failed');
  const result=await response.json();if(result.error)throw Error('redis_cleanup_command_failed');return result.result;
}
try{
  const verifying=process.argv[2]==='verify';
  const actions:unknown[]=verifying?JSON.parse(await readFile(path.join(report,'retirement.json'),'utf8')).actions:[];
  async function checked(action:string,args:string[]){const code=await run(args);actions.push({action,exit:code});await writeFile(path.join(report,'retirement.json'),JSON.stringify({status:'IN_PROGRESS',actions},null,2));if(code!==0)throw Error('retirement_cli_failed');}
  // The CLI reserves project pause for a human terminal. Do not automate that
  // confirmation: the test deployments are removed with its supported named
  // confirmation interface instead; the tunnel has already been stopped.
  if(!verifying){
    for(const name of keys)await checked(`remove_production_variable_${name}`,['env','remove',name,'--environment','production','--project',project,'--confirm-name',name]);
    for(const id of deployments)await checked(`remove_test_deployment_${id}`,['remove',id,'--confirm-name',id]);
  }
  if(actions.length!==11||actions.some((a:any)=>a.exit!==0))throw Error('retirement_actions_incomplete');
  // Both deployments have been retired before deleting revocations. No SCAN or FLUSH.
  const known=JSON.parse(await readFile(path.join(privateDir,'known-test-keys.json'),'utf8'));
  if(!Array.isArray(known)||known.length>50||known.some(k=>typeof k!=='string'||!/^vigia:v1:(attempt|binding|logout):[a-f0-9]{64}$/.test(k)))throw Error('invalid_exact_key_registry');
  const removed=known.length?await redis(['DEL',...known]):0;
  const remaining=known.length?await redis(['EXISTS',...known]):0;
  if(remaining!==0)throw Error('exact_keys_remain');
  const origin=await fetch('https://vigia-demo-etapa6.vercel.app/?retirement='+Date.now(),{cache:'no-store',redirect:'manual',signal:AbortSignal.timeout(15000)});
  if(origin.status===200)throw Error('retired_origin_still_available');
  await writeFile(path.join(report,'retirement.json'),JSON.stringify({status:'PASS',time:new Date().toISOString(),project,actions,production_variables_removed:keys,preview_untouched:true,deployments_removed:deployments,known_redis_keys:known.length,known_redis_keys_deleted:removed,known_redis_keys_remaining:remaining,unknown_browser_keys:'preserved; bounded by existing TTL of at most 3600 seconds',retired_origin_status:origin.status,api_process_preserved:7212},null,2));
  console.log(JSON.stringify({status:'PASS',retired_origin_status:origin.status,known_keys_remaining:remaining}));
}catch(error){console.log(JSON.stringify({status:'STOPPED',code:error instanceof Error&&/^[a-z_]+$/.test(error.message)?error.message:'sanitized_retirement_failure'}));process.exitCode=1;}
