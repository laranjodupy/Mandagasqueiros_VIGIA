/** Local-only candidate browser QA. Replay recorded synthetic telemetry, not a live camera. */
import {createServer} from 'node:http';import {spawn} from 'node:child_process';import {randomBytes} from 'node:crypto';import fs from 'node:fs/promises';import {createWriteStream} from 'node:fs';import path from 'node:path';import {createIngress} from '../scripts/tunnel-guard';
const report=path.resolve('../reports/etapa7-integracao/browser'),api='http://127.0.0.1:8027/api/v1/',origin='http://localhost:3177';await fs.mkdir(report,{recursive:true});
const user='qa7-local',password=randomBytes(32).toString('base64url'),secret=randomBytes(48).toString('base64url'),audit:unknown[]=[];
const post=async(route:string,body?:unknown)=>{const r=await fetch(api+route,{method:'POST',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});if(!r.ok)throw Error('fixture_api_failed_'+r.status);return r.json();};
const run=await post('runs',{camera_id:'etapa7-synthetic-browser',source_mode:'video'});
const recorded=(await fs.readFile('../reports/etapa7-integracao/local/real-engine/frames.jsonl','utf8')).trim().split(/\r?\n/).map(l=>JSON.parse(l));
const template=recorded.find(f=>f.risk.risk.level==='red')??recorded[0];
let guard=createIngress(user,password,e=>audit.push(e),8027),port=0,child:ReturnType<typeof spawn>|undefined,frame=0;
const listen=(server:ReturnType<typeof createServer>,port=0)=>new Promise<number>(r=>server.listen(port,'127.0.0.1',()=>r((server.address() as {port:number}).port)));
const close=async()=>{guard.closeAllConnections();await new Promise<void>(r=>guard.close(()=>r()));};
port=await listen(guard);
const auth='Basic '+Buffer.from(user+':'+password).toString('base64'),probe='http://127.0.0.1:'+port+'/api/v1/health';
const ingressChecks=[];for(const [name,method,header,expected] of [['no credential','GET','',401],['authenticated read','GET',auth,200],['authenticated write','POST',auth,403]] as const){const r=await fetch(probe,{method,headers:header?{Authorization:header}:{}});if(r.status!==expected)throw Error('ingress_probe_failed');ingressChecks.push({name,status:r.status});await r.arrayBuffer();}
await fs.writeFile(path.join(report,'control.json'),JSON.stringify({state:'receiving'}));
const log=createWriteStream(path.join(report,'next.log'));
const env={...process.env,NEXT_TELEMETRY_DISABLED:'1',VIGIA_PUBLIC_DEMO_RUN:JSON.stringify({run_id:run.run_id,camera_id:run.camera_id,created_at:run.created_at,synthetic:true}),VIGIA_ALLOW_LOCAL_HTTP:'1',VIGIA_BACKEND_URL:'http://127.0.0.1:'+port+'/api/v1',VIGIA_TUNNEL_USER:user,VIGIA_TUNNEL_PASSWORD:password,VIGIA_SESSION_SECRET:secret};
for(const key of ['VIGIA_DEMO_USERS_JSON','VIGIA_ASSIGNMENTS_JSON','VIGIA_AUTH_REDIS_URL','VIGIA_AUTH_REDIS_TOKEN'])delete env[key as keyof typeof env];
child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port','3177'],{windowsHide:true,stdio:['ignore','pipe','pipe'],env});child.stdout!.pipe(log);child.stderr!.pipe(log);
const sends:unknown[]=[],deadline=Date.now()+600000;let offline=false,nextFrame=0;
console.log(JSON.stringify({status:'READY',origin,kind:'real Next and HTTP API; SIMULATED replay of recorded synthetic telemetry for browser timing',ingress_port:port}));
try{while(Date.now()<deadline&&child.exitCode===null){const control=JSON.parse(await fs.readFile(path.join(report,'control.json'),'utf8'));if(control.state==='stop')break;
 if(control.state==='offline'&&!offline){await close();offline=true;}if(control.state!=='offline'&&offline){guard=createIngress(user,password,e=>audit.push(e),8027);await listen(guard,port);offline=false;}
 if(['receiving','indeterminate','offline'].includes(control.state)&&Date.now()>=nextFrame){const value=structuredClone(template);value.frame_id=frame++;value.timestamp_ms=frame*100;if(control.state==='indeterminate'){value.vision.load.status='lost';value.risk.risk={status:'indeterminate',level:'none',person_ids:[],assessment:'unavailable'};value.risk.zones=[{level:'red',polygon:[]},{level:'yellow',polygon:[]}];value.risk.signals=[];}
 const sent=await post('telemetry',{run_id:run.run_id,frame:value});sends.push({frame_id:value.frame_id,received_at:sent.received_at,state:control.state});nextFrame=Date.now()+4000;}
 if(control.state==='finished'){await post('runs/'+run.run_id+'/finish');await fs.writeFile(path.join(report,'control.json'),JSON.stringify({state:'hold-finished'}));}
 await new Promise(r=>setTimeout(r,100));}
}finally{try{await post('runs/'+run.run_id+'/finish');}catch{}if(child.exitCode===null){child.kill();await new Promise(r=>child!.once('exit',r));}if(!offline)await close();log.end();await fs.writeFile(path.join(report,'lifecycle.json'),JSON.stringify({kind:'synthetic HTTP delivery fixture, no camera or new inference',run,ingress_checks:ingressChecks,ingress_audit:audit,sends,cleaned:true},null,2));console.log('CANDIDATE_BROWSER_CLEANED');}
