/** Explicit HTTPS proof against the dedicated published demo; no secret values in reports. */
import {readFile,writeFile,access} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {redis,privateKey} from '../lib/auth-store';
import {accounts} from '../lib/auth';
const priv=path.resolve('.env.etapa6'),report=path.resolve('../reports/etapa6-local'),active=process.argv[2]==='active';
const env=JSON.parse(await readFile(path.join(priv,'deployment-env.json'),'utf8')),passwords=JSON.parse(await readFile(path.join(priv,'demo-passwords.json'),'utf8'));
const origin=env.VIGIA_APP_ORIGIN;Object.assign(process.env,env);
const ensure=(ok:unknown,code:string)=>{if(!ok)throw Error(code);};
ensure(origin==='https://vigia-demo-etapa6.vercel.app'&&process.env.NODE_TLS_REJECT_UNAUTHORIZED!=='0','normal_tls_required');
const userMap=JSON.parse(env.VIGIA_DEMO_USERS_JSON),all=accounts(),checks:unknown[]=[],knownFile=path.join(priv,'known-test-keys.json');
const known=new Set<string>(await access(knownFile).then(async()=>JSON.parse(await readFile(knownFile,'utf8')),()=>[]));
const markers=[env.VIGIA_SESSION_SECRET,env.VIGIA_AUTH_REDIS_URL,env.VIGIA_AUTH_REDIS_TOKEN,env.VIGIA_TUNNEL_PASSWORD,...Object.values(passwords),...Object.values(userMap).map((u:any)=>u.password_hash)].filter(v=>typeof v==='string'&&v.length>10) as string[];
async function check(name:string,route:string,status:number,cookie?:string,options:RequestInit={}){
  const before=performance.now(),r=await fetch(origin+route,{...options,headers:{...(cookie?{Cookie:cookie}:{}),...options.headers},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000)});
  const body=Buffer.from(await r.arrayBuffer());ensure(r.status===status,'http_'+name.replace(/[^a-z0-9]/gi,'_')+'_'+r.status+'_expected_'+status);
  if(!route.includes('/clips/'))ensure(!markers.some(m=>body.includes(Buffer.from(m))),'private_marker_in_response');
  ensure(r.headers.get('cache-control')?.includes('no-store'),'private_cache_control_missing');
  checks.push({name,status:r.status,bytes:body.length,rtt_ms:Math.round(performance.now()-before)});return {r,body,json:()=>JSON.parse(body.toString())};
}
const post=(body:unknown):RequestInit=>({method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)});
try{
  await check('no_session','/api/vigia/runs',401);
  for(const subject of ['supervisor-demo','worker-a','worker-b']){
    known.add(privateKey('attempt',subject));known.add(privateKey('attempt','GLOBAL'));
    const login=await check('login_'+subject,'/api/auth/login',200,undefined,post({username:subject,password:passwords[subject]}));
    const set=login.r.headers.get('set-cookie')??'';ensure(/^__Host-vigia-session=/.test(set)&&['HttpOnly','Secure','SameSite=Strict','Path=/','Max-Age=3600'].every(x=>set.includes(x))&&!/domain=/i.test(set),'session_cookie_flags');
    const cookie=set.split(';')[0],token=cookie.slice(cookie.indexOf('=')+1);markers.push(token);
    const s=(await check('session_'+subject,'/api/auth/session',200,cookie)).json();ensure(s.role===all[subject].role,'role_wrong');
    const runs=(await check('runs_'+subject,'/api/vigia/runs',200,cookie)).json();
    if(!active)ensure(runs.length===0,'bootstrap_must_have_no_grants');
    else{
      ensure(runs.length===1&&runs[0].run_id===all[subject].grants[0].run_id,'scope_wrong');
      const grant=all[subject].grants[0],q='?run_id='+grant.run_id;
      const telemetry=(await check('telemetry_'+subject,'/api/vigia/telemetry'+q,200,cookie)).json();
      const alerts=(await check('alerts_'+subject,'/api/vigia/alerts'+q,200,cookie)).json();
      if(s.role==='worker'){
        ensure(Object.keys(telemetry).sort().join(',')==='frame_id,personal_assessment,run_id,state,timestamp_ms','personal_telemetry_not_minimal');
        for(const item of alerts.items)ensure(JSON.stringify(item.event.person_ids)===JSON.stringify([grant.track_id])&&item.event.clip===undefined&&item.event.scale===undefined,'foreign_personal_data');
        await check('deny_metrics_'+subject,'/api/vigia/metrics'+q,403,cookie);
        await check('deny_clips_'+subject,'/api/vigia/clips/11111111-1111-4111-8111-111111111111'+q,403,cookie);
        known.add(privateKey('binding',JSON.stringify([subject,grant])));
      }else if(alerts.items.length){
        const first=alerts.items.find((a:any)=>a.event.clip_available);
        if(first){const route='/api/vigia/clips/'+first.event_id+q,c=await check('supervisor_clip',route,200,cookie);ensure(c.r.headers.get('content-type')?.startsWith('video/mp4'),'clip_type_wrong');
          const folder=(await readFile(path.join(report,'active-run-directory.txt'),'utf8')).trim();
          const {readdir}=await import('node:fs/promises');const localFiles=await readdir(path.join(folder,'engine-output/clipes'));let match=false;
          for(const file of localFiles)if(file.endsWith('.mp4')){const local=await readFile(path.join(folder,'engine-output/clipes',file));if(c.body.equals(local))match=true;}
          ensure(match,'published_clip_bytes_not_equal_to_original');
          checks.push({name:'clip_sha256',value:createHash('sha256').update(c.body).digest('hex'),decoded_playback_not_claimed:true});
          const tag=c.r.headers.get('etag');if(tag){await check('range_matching','/api/vigia/clips/'+first.event_id+q,206,cookie,{headers:{Range:'bytes=0-127','If-Range':tag}});
            await check('range_divergent','/api/vigia/clips/'+first.event_id+q,200,cookie,{headers:{Range:'bytes=0-127','If-Range':'"different"'}});
            await check('range_invalid','/api/vigia/clips/'+first.event_id+q,400,cookie,{headers:{Range:'bytes=0-127','If-Range':'W/"weak"'}});}
        }
      }
    }
    const out=await check('logout_'+subject,'/api/auth/logout',200,cookie,{method:'POST',headers:{Origin:origin}});ensure(out.r.headers.get('set-cookie')?.includes('Max-Age=0'),'logout_cookie_not_cleared');
    await check('revoked_copy_'+subject,'/api/vigia/runs',401,cookie);
    const revoked=privateKey('logout',token);known.add(revoked);ensure(await redis(['GET',revoked])==='1','logout_not_in_real_redis');const ttl=await redis(['TTL',revoked]);ensure(typeof ttl==='number'&&ttl>0&&ttl<=3600,'revocation_ttl_wrong');
    checks.push({name:'real_redis_revocation_'+subject,ttl_s:ttl,cookie_secure:true,cookie_http_only:true,cookie_same_site:'Strict'});
  }
  const html=await(await fetch(origin,{redirect:'error'})).text();ensure(!markers.some(m=>html.includes(m)),'private_marker_in_html');
  const assets=[...html.matchAll(/(?:src|href)="(\/_next\/[^"?#]+\.(?:js|css))[^" ]*"/g)].map(m=>m[1]);
  for(const asset of new Set(assets)){const r=await fetch(origin+asset,{redirect:'error'});ensure(r.ok,'client_asset_not_available');const source=await r.text();ensure(!markers.some(m=>source.includes(m)),'private_marker_in_client_asset');ensure(!source.includes('linguist-irritant-subpar.ngrok-free.dev'),'backend_url_in_client_bundle');}
  await writeFile(path.join(report,active?'production-active-tests.json':'production-bootstrap-tests.json'),JSON.stringify({status:'PASS',origin,scope:active?'current real synthetic run':'bootstrap users without grants',checks,client_assets_scanned:new Set(assets).size,private_marker_hits:0,backend_domain_hits_in_client:0,normal_tls:true,private_known_key_registry:true,browser_logout_keys:'not extracted; leave revocation TTLs intact until safe retirement'},null,2));
  console.log(JSON.stringify({production_https:'PASS',active,checks:checks.length,client_assets:new Set(assets).size,private_marker_hits:0}));
}catch(error){const code=error instanceof Error&&/^[a-zA-Z0-9_]+$/.test(error.message)?error.message:'sanitized_production_check_failure';await writeFile(path.join(report,'production-check-failure.json'),JSON.stringify({status:'FAIL',active,code,checks},null,2));console.log(JSON.stringify({status:'FAIL',code}));process.exitCode=1;}
finally{await writeFile(knownFile,JSON.stringify([...known]),{mode:0o600});}
