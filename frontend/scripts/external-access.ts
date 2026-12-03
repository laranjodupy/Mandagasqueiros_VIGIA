/** Explicit Stage 6 operator CLI. Private config stays in the ignored .env.etapa6 directory. */
import nextEnv from '@next/env';
import {randomBytes,randomUUID,createHash} from 'node:crypto';
import {readFile,writeFile,mkdir,readdir,copyFile,access} from 'node:fs/promises';
import {spawn,type ChildProcess} from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import {trafficPolicy,pollingBudget} from './tunnel-policy';
import {hashPassword} from '../lib/passwords';

const root=path.resolve('..'),privateDir=path.resolve('.env.etapa6'),report=path.join(root,'reports/etapa6-local');
const domain='linguist-irritant-subpar.ngrok-free.dev',publicOrigin='https://'+domain;
const exists=(file:string)=>access(file).then(()=>true,()=>false),pause=(ms:number)=>new Promise(r=>setTimeout(r,ms));
const save=(name:string,value:unknown)=>writeFile(path.join(report,name),JSON.stringify(value,null,2));
const ensure=(ok:unknown,code:string)=>{if(!ok)throw Error(code);};
const mode=process.argv[2];await mkdir(report,{recursive:true});
async function prepare(){
  ensure(!await exists(path.join(privateDir,'tunnel.json')),'private_configuration_already_exists');
  const original=await readFile('.env.local');
  const agent=JSON.parse(await readFile(path.join(privateDir,'agent.json'),'utf8'));
  ensure(/^[A-Za-z0-9_-]{25,200}$/.test(agent.authtoken),'agent_credential_invalid');
  for(const key of Object.keys(process.env))if(key.startsWith('VIGIA_'))delete process.env[key];
  nextEnv.loadEnvConfig(process.cwd(),false,{info(){},error(){}},true);
  for(const key of ['VIGIA_AUTH_REDIS_URL','VIGIA_AUTH_REDIS_TOKEN'])ensure(process.env[key]?.trim(),'private_redis_configuration_missing');
  const redisUrl=new URL(process.env.VIGIA_AUTH_REDIS_URL!);ensure(redisUrl.protocol==='https:'&&redisUrl.pathname==='/'&&!redisUrl.username&&!redisUrl.password&&!redisUrl.search&&!redisUrl.hash,'invalid_redis_endpoint');
  const user='vigia-vercel-demo',password=randomBytes(36).toString('base64url'),secret=randomBytes(48).toString('base64url');
  const usernames=['supervisor-demo','worker-a','worker-b'],passwords=Object.fromEntries(usernames.map(s=>[s,randomBytes(24).toString('base64url')]));
  const users:Record<string,{password_hash:string}>=Object.fromEntries(await Promise.all(usernames.map(async s=>[s,{password_hash:await hashPassword(passwords[s])}])));
  const assignments=Object.fromEntries(usernames.map(s=>[s,{role:s==='supervisor-demo'?'supervisor':'worker',grants:[]}]));
  const env={VIGIA_BACKEND_URL:publicOrigin+'/api/v1',VIGIA_TUNNEL_USER:user,VIGIA_TUNNEL_PASSWORD:password,VIGIA_SESSION_SECRET:secret,
    VIGIA_ASSIGNMENTS_JSON:JSON.stringify(assignments),VIGIA_DEMO_USERS_JSON:JSON.stringify(users),VIGIA_APP_ORIGIN:'https://vigia-demo-etapa6.vercel.app',
    VIGIA_AUTH_REDIS_URL:process.env.VIGIA_AUTH_REDIS_URL!,VIGIA_AUTH_REDIS_TOKEN:process.env.VIGIA_AUTH_REDIS_TOKEN!};
  await writeFile(path.join(privateDir,'tunnel.json'),JSON.stringify({user,password,domain}),{mode:0o600});
  await writeFile(path.join(privateDir,'ngrok.json'),JSON.stringify({version:3,agent:{authtoken:agent.authtoken,web_addr:'127.0.0.1:4046'}}),{mode:0o600});
  await writeFile(path.join(privateDir,'policy.json'),JSON.stringify(trafficPolicy(user,password),null,2),{mode:0o600});
  await writeFile(path.join(privateDir,'deployment-env.json'),JSON.stringify(env),{mode:0o600});
  await writeFile(path.join(privateDir,'demo-passwords.json'),JSON.stringify(passwords),{mode:0o600});
  const staging=path.join(os.tmpdir(),'vigia-etapa6-source-'+randomUUID());await mkdir(staging);
  const staged:string[]=[];
  async function copy(relative:string){
    const from=path.join(process.cwd(),relative),to=path.join(staging,relative);
    const entries=await readdir(from,{withFileTypes:true});await mkdir(to,{recursive:true});
    for(const entry of entries){ensure(!entry.isSymbolicLink(),'source_symlink_refused');ensure(!entry.name.startsWith('.env')&&entry.name!=='node_modules','private_source_refused');
      const r=path.join(relative,entry.name);if(entry.isDirectory())await copy(r);else{await copyFile(path.join(process.cwd(),r),path.join(staging,r));staged.push(r);}}
  }
  for(const dir of ['app','lib'])await copy(dir);if(await exists('public'))await copy('public');
  for(const file of ['package.json','package-lock.json','next.config.ts','tsconfig.json','next-env.d.ts','.vercelignore']){await copyFile(file,path.join(staging,file));staged.push(file);}
  const markers=[agent.authtoken,password,secret,...Object.values(passwords),...Object.values(users).map(u=>u.password_hash),process.env.VIGIA_AUTH_REDIS_URL!,process.env.VIGIA_AUTH_REDIS_TOKEN!];
  for(const file of staged){const bytes=await readFile(path.join(staging,file));ensure(!markers.some(m=>bytes.includes(Buffer.from(m))),'private_marker_in_staged_source');}
  await writeFile(path.join(privateDir,'staging.json'),JSON.stringify({directory:staging}),{mode:0o600});
  await save('deployment-source.json',{status:'PASS',kind:'explicit allowlist copy; not uploaded',files:staged.map(s=>s.replaceAll('\\','/')).sort(),private_marker_hits:0,private_environment_unchanged:(await readFile('.env.local')).equals(original)});
  await save('environment-names.json',{project_candidate:'vigia-demo-etapa6',team:'madagasqueiros',root:'staged frontend only',production_sensitive_names:Object.keys(env),preview:'No Production secrets copied; fail closed until configured independently',unset_in_external_environment:['VIGIA_ALLOW_LOCAL_HTTP'],bootstrap_grants:'empty; active run/tracks require fresh observation and redeployment',agent_authtoken_never_sent_to_vercel:true});
  await save('polling-budget.json',{kind:'conservative fan-out estimates, not account usage measurements',ngrok_free_documented_monthly_http_limit:20000,ngrok_account_observed_per_minute:4000,scenarios:[pollingBudget(1,0,10),pollingBudget(0,1,10),pollingBudget(1,2,3),pollingBudget(1,2,10),pollingBudget(1,2,20,true)],byte_quota:'Measure payload and clips separately; account observed 1 GB/month',redis_quota:'not inferred from ngrok/Vercel quotas'});
  console.log(JSON.stringify({prepare:'PASS',staged_files:staged.length,private_marker_hits:0,active_grants:0,credentials:'private ignored files only'}));
}
async function probe(){
  const config=JSON.parse(await readFile(path.join(privateDir,'tunnel.json'),'utf8'));
  const auth='Basic '+Buffer.from(config.user+':'+config.password).toString('base64');
  const headers={'ngrok-skip-browser-warning':'1'},checks:unknown[]=[],rtts:number[]=[];
  const get=async(name:string,route:string,expected:number,authorization?:string,options:RequestInit={})=>{
    const before=performance.now(),r=await fetch(publicOrigin+route,{...options,headers:{...headers,...(authorization?{Authorization:authorization}:{}),...options.headers},redirect:'error',signal:AbortSignal.timeout(12000)});
    const bytes=Buffer.from(await r.arrayBuffer()),ms=Math.round((performance.now()-before)*100)/100;
    ensure(r.status===expected,'external_'+name+'_unexpected_status_'+r.status);
    checks.push({name,status:r.status,rtt_including_body_ms:ms,bytes:bytes.length,ingress_denial:r.headers.has('x-vigia-ingress')});
    return {r,bytes,ms};
  };
  await get('unauthenticated_get','/api/v1/health',401);
  await get('wrong_basic','/api/v1/health',401,'Basic '+Buffer.from(config.user+':wrong').toString('base64'));
  const a=await get('authenticated_get','/api/v1/health',200,auth);ensure(a.r.headers.get('content-type')?.includes('application/json')&&JSON.parse(a.bytes.toString()).status==='ok','external_health_not_json');
  const marker='etapa6-'+randomUUID();
  const post=await get('authenticated_post','/api/v1/runs?etapa6_probe='+marker,403,auth,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
  ensure(!post.r.headers.has('x-vigia-ingress'),'write_reached_ingress_instead_of_edge');
  for(const method of ['PUT','PATCH','DELETE','OPTIONS','HEAD'])await get('denied_'+method,'/api/v1/runs',403,auth,{method});
  for(let i=0;i<8;i++){const measured=await get('health_rtt_'+i,'/api/v1/health',200,auth);rtts.push(measured.ms);}
  const audit=(await readFile(path.join(report,'ingress-audit.jsonl'),'utf8')).trim().split(/\r?\n/).filter(Boolean).map(x=>JSON.parse(x));
  const writes=audit.filter(x=>x.method!=='GET');ensure(writes.length===0,'external_non_get_reached_local_ingress');
  let apiLogProbed=false,markerFound=false;
  for(const relative of ['reports/etapa4-associacao/api.log','reports/etapa4-associacao/nova-20261201-e1142aad/api.log','reports/etapa4-associacao/console-20261202-df9bec20/api.log'])if(await exists(path.join(root,relative))){apiLogProbed=true;if((await readFile(path.join(root,relative),'utf8')).includes(marker))markerFound=true;}
  ensure(!markerFound,'external_post_found_in_api_log');
  let clip:{status:string;bytes?:number;sha256?:string;http_status?:number}={status:'known historical clip not found in current API'};
  const runId='0aa75439-3bcd-4440-a177-0b578e58b2f0';
  const history=await fetch(publicOrigin+'/api/v1/alerts?run_id='+runId+'&offset=0&limit=10',{headers:{...headers,Authorization:auth},signal:AbortSignal.timeout(12000)});
  if(history.ok){const alerts=await history.json();if(alerts.length){const eventId=alerts[0].event_id;
    const c=await get('historical_clip_download','/api/v1/alerts/'+eventId+'/clip?run_id='+runId,200,auth);const local=await readFile(path.join(root,'reports/etapa4-associacao/etapa5-64d1000aab/engine-output/clipes/alerta_01_t4.8s.mp4'));
    ensure(c.bytes.equals(local),'external_clip_bytes_differ');clip={status:'download PASS; playback not inferred',bytes:c.bytes.length,sha256:createHash('sha256').update(c.bytes).digest('hex'),http_status:c.r.status};}}
  rtts.sort((a,b)=>a-b);
  await save('tunnel-tests.json',{status:'PASS',provider:'ngrok',domain,architecture:'HTTPS ngrok Basic + GET-only policy -> loopback ingress 8016 -> unchanged API 8014',checks,post_probe_marker:marker,local_ingress_non_gets:writes.length,api_log_marker_found:markerFound,api_logs_read:apiLogProbed,clip,rtt:{samples:rtts.length,min_ms:rtts[0],median_ms:(rtts[3]+rtts[4])/2,max_ms:rtts.at(-1),meaning:'external HTTPS health round trip including body; not FPS or inference latency'}});
  console.log(JSON.stringify({tunnel:'PASS',checks:checks.length,external_writes_reached_ingress:0,external_post_in_api_logs:false,clip:clip.status,median_rtt_ms:(rtts[3]+rtts[4])/2}));
}
async function seedBrowserTestUsers(){
  // Only new synthetic end-user passwords are provided by the UI test process.
  // It never reads the agent token, Redis credential, tunnel password or session secret.
  const file=path.join(privateDir,'browser-test-input.json'),passwords=JSON.parse(await readFile(file,'utf8'));
  const expected=['supervisor-demo','worker-a','worker-b'];ensure(Object.keys(passwords).sort().join(',')===expected.sort().join(','),'invalid_test_subjects');
  const users:Record<string,{password_hash:string}>={};for(const subject of expected){ensure(typeof passwords[subject]==='string'&&/^[A-Za-z0-9_-]{24,128}$/.test(passwords[subject]),'invalid_test_password');users[subject]={password_hash:await hashPassword(passwords[subject])};}
  const envFile=path.join(privateDir,'deployment-env.json'),env=JSON.parse(await readFile(envFile,'utf8'));
  const assignments=JSON.parse(env.VIGIA_ASSIGNMENTS_JSON);ensure(Object.values(assignments).every((a:any)=>a.grants.length===0),'cannot_replace_active_credentials');
  env.VIGIA_DEMO_USERS_JSON=JSON.stringify(users);await writeFile(envFile,JSON.stringify(env));await writeFile(path.join(privateDir,'demo-passwords.json'),JSON.stringify(passwords));
  // This separate ignored file contains ONLY disposable end-user passwords, generated by
  // the browser tester. Keep it until tests finish; never make server-secret files readable.
  console.log(JSON.stringify({test_users_prepared:3,scope:'synthetic only; still no grants',server_secrets_shared_with_ui:false}));
}
async function associate(){
  const folder=(await readFile(path.join(report,'active-run-directory.txt'),'utf8')).trim();ensure(folder.startsWith(path.join(root,'reports/etapa4-associacao')+path.sep),'invalid_run_directory');
  const assignment=JSON.parse(await readFile(path.join(folder,'auto-assignment.json'),'utf8'));
  ensure(assignment.scope==='synthetic_test_only'&&assignment.human_confirmation===false,'invalid_synthetic_assignment');
  const run=assignment.run,q='?run_id='+run.run_id;
  const live=JSON.parse(await readFile(path.join(folder,'auto-live.json'),'utf8'));ensure(Date.now()-live.observed_at_ms<2500&&!live.loss_or_change_since_assignment&&!await exists(path.join(folder,'auto-invalidated.json')),'synthetic_assignment_not_current');
  const get=async(resource:string)=>{const r=await fetch('http://127.0.0.1:8014/api/v1/'+resource+q,{signal:AbortSignal.timeout(2000)});ensure(r.ok,'api_unavailable');return r.json();};
  const status=await get('status'),latest=await get('telemetry/latest');
  ensure(status.run.run_id===run.run_id&&status.run.camera_id===run.camera_id&&status.run.created_at===run.created_at&&status.state==='receiving'&&!status.run.finished_at&&!latest.stale&&!latest.run_finished,'run_no_longer_current');
  ensure(assignment.people.length===2&&new Set(assignment.people.map((p:any)=>p.track_id)).size===2,'ambiguous_tracks');
  const grants:any={'supervisor-demo':{role:'supervisor',grants:[{run_id:run.run_id,camera_id:run.camera_id}]}};
  for(const p of assignment.people){ensure(['worker-a','worker-b'].includes(p.username)&&Number.isSafeInteger(p.track_id)&&p.track_id>=0&&latest.telemetry.frame.vision.people.some((v:any)=>v.id===p.track_id),'track_not_visible');
    grants[p.username]={role:'worker',grants:[{run_id:run.run_id,camera_id:run.camera_id,track_id:p.track_id,binding_id:randomUUID(),run_created_at:run.created_at}]};}
  ensure(Object.keys(grants).length===3,'duplicate_subject');
  const file=path.join(privateDir,'deployment-env.json'),env=JSON.parse(await readFile(file,'utf8'));
  env.VIGIA_SESSION_SECRET=randomBytes(48).toString('base64url');env.VIGIA_ASSIGNMENTS_JSON=JSON.stringify(grants);await writeFile(file,JSON.stringify(env));
  await save('current-synthetic-association.json',{scope:'synthetic automatic test only',run,people:assignment.people,frame_id:latest.telemetry.frame.frame_id,published:false,new_bindings:true,bootstrap_sessions_invalidated_by_new_secret:true});
  console.log(JSON.stringify({association:'PREPARED_LOCALLY',run_id:run.run_id,requires_private_vercel_env_update_and_redeployment:true}));
}
try{if(mode==='prepare')await prepare();else if(mode==='probe')await probe();else if(mode==='seed-browser-test-users')await seedBrowserTestUsers();else if(mode==='associate')await associate();else throw Error('unknown_mode');}
catch(error){const code=error instanceof Error&&/^[a-zA-Z0-9_]+$/.test(error.message)?error.message:'sanitized_external_access_failure';console.log(JSON.stringify({status:'STOPPED',code}));process.exitCode=1;}
