import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer,type Server} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createIngress} from '../scripts/tunnel-guard';
import {trafficPolicy,pollingBudget} from '../scripts/tunnel-policy';
const user='vigia-test',password='x'.repeat(48),auth='Basic '+Buffer.from(user+':'+password).toString('base64');
const listen=(s:Server)=>new Promise<number>(r=>s.listen(0,'127.0.0.1',()=>r((s.address() as {port:number}).port)));
const close=(s:Server)=>new Promise<void>(r=>{s.closeAllConnections();s.close(()=>r());});
test('ngrok policy denies all non-GET before enforcing Basic; credentials cannot inject CEL/YAML',()=>{
  const p=trafficPolicy(user,password);assert.equal(p.on_http_request[0].expressions?.[0],"req.method != 'GET'");
  assert.equal(p.on_http_request[0].actions[0].type,'deny');assert.deepEqual(p.on_http_request[1].actions[0].config,{credentials:[user+':'+password],enforce:true});
  for(const pair of [['bad:name',password],[user,'short'],[user,password+'\n']])assert.throws(()=>trafficPolicy(pair[0],pair[1]));
});
test('ingress rejects unauthenticated reads and every write without reaching upstream; strips private headers',async()=>{
  const received:{method:string|undefined;headers:Record<string,unknown>}[]=[],audit:unknown[]=[];
  const api=createServer((req,res)=>{received.push({method:req.method,headers:req.headers});res.writeHead(200,{'Content-Type':'application/json'});res.end('{"status":"ok"}');});
  const apiPort=await listen(api),guard=createIngress(user,password,e=>audit.push(e),apiPort),port=await listen(guard),origin='http://127.0.0.1:'+port;
  try{
    assert.equal((await fetch(origin+'/api/v1/health')).status,401);
    for(const method of ['POST','PUT','PATCH','DELETE','OPTIONS','HEAD'])assert.equal((await fetch(origin+'/api/v1/runs',{method,headers:{Authorization:auth}})).status,403);
    assert.equal((await fetch(origin+'/docs',{headers:{Authorization:auth}})).status,404);
    assert.equal((await fetch(origin+'/api/v1/health?target=http://elsewhere',{headers:{Authorization:auth}})).status,400);
    assert.equal((await fetch(origin+'/api/v1/health',{headers:{Authorization:auth,Range:'bytes=0-1'}})).status,400);
    assert.equal(received.length,0);
    const r=await fetch(origin+'/api/v1/health',{headers:{Authorization:auth,Cookie:'private-cookie',secret:'never-forward'}});
    assert.equal(r.status,200);assert.deepEqual(await r.json(),{status:'ok'});assert.equal(received.length,1);
    assert.equal(received[0].method,'GET');for(const name of ['authorization','cookie','secret'])assert.equal(received[0].headers[name],undefined);
    assert.ok(!JSON.stringify(audit).includes(password));
  }finally{await close(guard);await close(api);}
});
test('ingress preserves restricted Range/If-Range and 206/200/404/416 responses',async()=>{
  let matching=true;const requests:{range?:string;condition?:string}[]=[];
  const api=createServer((req,res)=>{requests.push({range:req.headers.range,condition:String(req.headers['if-range']??'')});const q=new URL(req.url!,'http://test');
    if(q.searchParams.get('run_id')?.startsWith('4')){res.writeHead(404).end();return;}
    if(req.headers.range==='bytes=999-'){res.writeHead(416,{'Content-Range':'*/4'}).end();return;}
    if(req.headers.range&&matching){res.writeHead(206,{'Content-Type':'video/mp4','Content-Length':2,'Content-Range':'bytes 0-1/4','ETag':'"clip"'}).end('ab');return;}
    res.writeHead(200,{'Content-Type':'video/mp4','Content-Length':4,'ETag':'"clip"'}).end('abcd');});
  const portApi=await listen(api),guard=createIngress(user,password,()=>{},portApi),port=await listen(guard),url='http://127.0.0.1:'+port+'/api/v1/alerts/11111111-1111-4111-8111-111111111111/clip?run_id=22222222-2222-4222-8222-222222222222';
  try{
    const get=(headers:Record<string,string>)=>fetch(url,{headers:{Authorization:auth,...headers}});
    const a=await get({Range:'bytes=0-1','If-Range':'"clip"'});assert.equal(a.status,206);assert.equal(await a.text(),'ab');
    matching=false;const b=await get({Range:'bytes=0-1','If-Range':'"other"'});assert.equal(b.status,200);assert.equal(await b.text(),'abcd');
    assert.equal((await get({Range:'bytes=999-'})).status,416);
    const before=requests.length;assert.equal((await get({Range:'bytes=0-1','If-Range':'W/"clip"'})).status,400);assert.equal(requests.length,before);
    const ignored=await get({'If-Range':'"clip"'});await ignored.arrayBuffer();assert.equal(requests.at(-1)?.condition,'');
    assert.equal((await fetch(url.replace('22222222-2222-4222-8222-222222222222','44444444-4444-4444-8444-444444444444'),{headers:{Authorization:auth}})).status,404);
  }finally{await close(guard);await close(api);}
});
test('quota accounts for server fan-out, not just browser requests or inference FPS',()=>{
  const q=pollingBudget(1,2,10);assert.equal(q.estimated_requests_upper_bound,9650);assert.ok(q.requests_per_minute_upper_bound<4000);assert.equal(q.not_fps,true);
  assert.throws(()=>pollingBudget(-1,2,10));
});
test('deployment example contains the exact private variable names without duplicates',async()=>{
  const example=await readFile('.env.example','utf8'),names=[...example.matchAll(/^(VIGIA_[A-Z0-9_]+)=/gm)].map(m=>m[1]);
  assert.equal(names.length,new Set(names).size);assert.ok(names.includes('VIGIA_AUTH_REDIS_TOKEN'));assert.ok(!example.includes('VIGIA_AUTH_REDIS-TOKEN'));
  for(const file of ['auth.ts','auth-store.ts','upstream.ts','login.ts']){
    const source=await readFile('lib/'+file,'utf8');for(const match of source.matchAll(/process\.env\.(VIGIA_[A-Z0-9_]+)/g))assert.ok(names.includes(match[1]),'missing private variable name '+match[1]);
  }
  const ignore=await readFile('.vercelignore','utf8');for(const item of ['.env*','node_modules/','tests/','scripts/'])assert.ok(ignore.includes(item));
});
