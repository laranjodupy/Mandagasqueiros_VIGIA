/** Loopback-only ingress sidecar. Original FastAPI and local engine POST remain unchanged. */
import {createServer,request as upstream,type IncomingMessage} from 'node:http';
import {timingSafeEqual} from 'node:crypto';
import {appendFileSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {validateRange,validateIfRange} from '../lib/upstream';
type Audit={time:string;method:string;path:string;status:number;forwarded:boolean};
const UUID='[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12}';
const allow=new RegExp('^/api/v1/(health|runs|status|telemetry/latest|alerts|metrics|alerts/'+UUID+'(?:/clip)?)$');
export function createIngress(user:string,password:string,audit:(entry:Audit)=>void,apiPort=8014){
  if(!/^[a-z0-9_-]{3,64}$/.test(user)||!/^[A-Za-z0-9_-]{32,128}$/.test(password)||!Number.isInteger(apiPort)||apiPort<1024||apiPort>65535)throw Error('invalid_ingress_configuration');
  const expected=Buffer.from('Basic '+Buffer.from(user+':'+password).toString('base64'));
  const server=createServer((req,res)=>{
    let pathname='invalid',recorded=false,forwarded=false;
    const record=(status:number)=>{if(recorded)return;recorded=true;audit({time:new Date().toISOString(),method:req.method??'',path:pathname,status,forwarded});};
    function reject(status:number,code:string){record(status);res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','X-Vigia-Ingress':'denied'});res.end(JSON.stringify({error:code}));}
    // Method gate precedes authentication, path parsing and any upstream socket.
    if(req.method!=='GET'){reject(403,'read_only');return;}
    const auth=Buffer.from(req.headers.authorization??'');
    if(auth.length!==expected.length||!timingSafeEqual(auth,expected)){reject(401,'server_auth_required');return;}
    if(!req.url?.startsWith('/')||req.url.startsWith('//')||req.headers['transfer-encoding']||Number(req.headers['content-length']??0)!==0){reject(400,'invalid_request');return;}
    const url=new URL(req.url,'http://ingress.invalid');pathname=url.pathname;
    if(!allow.test(pathname)){reject(404,'not_found');return;}
    const simple=pathname.endsWith('/health')||pathname.endsWith('/runs'),alerts=pathname.endsWith('/alerts');
    const allowed=simple?[]:alerts?['run_id','offset','limit']:['run_id'];
    for(const key of url.searchParams.keys())if(!allowed.includes(key)||url.searchParams.getAll(key).length!==1){reject(400,'invalid_query');return;}
    if(!simple&&!new RegExp('^'+UUID+'$').test(url.searchParams.get('run_id')??'')){reject(400,'invalid_query');return;}
    const clip=pathname.endsWith('/clip');let range:string|undefined,ifRange:string|undefined;
    try{
      if(!clip&&(req.headers.range||req.headers['if-range']))throw Error();
      range=validateRange(typeof req.headers.range==='string'?req.headers.range:null);
      ifRange=validateIfRange(typeof req.headers['if-range']==='string'?req.headers['if-range']:null);
    }catch{reject(400,'invalid_range');return;}
    // No incoming cookies, Authorization, Host or arbitrary headers reach the API.
    const headers:Record<string,string>={Accept:clip?'video/mp4':'application/json','Accept-Encoding':'identity',...(range?{Range:range}:{}),...(range&&ifRange?{'If-Range':ifRange}:{})};
    forwarded=true;const max=clip?256*1024*1024:2*1024*1024;
    const target=upstream({hostname:'127.0.0.1',port:apiPort,path:url.pathname+url.search,method:'GET',headers},response=>{
      const length=response.headers['content-length'];
      if(length&&(!/^\d+$/.test(length)||Number(length)>max)){response.destroy();reject(502,'response_too_large');return;}
      const output:Record<string,string>={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
      for(const name of ['content-type','content-length','content-range','accept-ranges','etag','last-modified']){
        const value=response.headers[name];if(typeof value==='string')output[name]=value;
      }
      res.writeHead(response.statusCode??502,output);let count=0;
      response.on('data',(chunk:Buffer)=>{count+=chunk.length;if(count>max){response.destroy();res.destroy();}});
      response.on('error',()=>{record(502);res.destroy();});
      response.pipe(res);response.on('end',()=>record(response.statusCode??502));
    });
    const timer=setTimeout(()=>target.destroy(Error('deadline')),clip?20000:8000);
    target.on('error',()=>{if(!res.headersSent)reject(502,'source_unavailable');else{record(502);res.destroy();}});
    const cancel=()=>{clearTimeout(timer);if(!res.writableEnded)target.destroy();};res.on('close',cancel);res.on('finish',()=>clearTimeout(timer));
    req.on('aborted',()=>target.destroy());target.end();
  });
  server.headersTimeout=5000;server.requestTimeout=10000;return server;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const config=JSON.parse(await readFile('.env.etapa6/tunnel.json','utf8'));
  const audit=path.resolve('../reports/etapa6-local/ingress-audit.jsonl');
  const server=createIngress(config.user,config.password,e=>appendFileSync(audit,JSON.stringify(e)+'\n'));
  server.listen(8016,'127.0.0.1',()=>console.log('PRIVATE_INGRESS_READY api=127.0.0.1:8014 ingress=127.0.0.1:8016'));
  for(const signal of ['SIGINT','SIGTERM'] as const)process.on(signal,()=>{server.closeAllConnections();server.close(()=>process.exit(0));});
}
