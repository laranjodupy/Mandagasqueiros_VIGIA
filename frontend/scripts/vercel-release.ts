/** Private deployment transport. Never sends values as arguments or prints them. */
import {spawn} from 'node:child_process';
import {readFile,writeFile,unlink,access} from 'node:fs/promises';
import path from 'node:path';

const privateDir=path.resolve('.env.etapa6'),report=path.resolve('../reports/etapa6-local');
const cli=path.join(privateDir,'cli/node_modules/vercel/dist/vc.js'),auth=path.join(privateDir,'vercel-auth');
const staging=JSON.parse(await readFile(path.join(privateDir,'staging.json'),'utf8')).directory;
const allowed=['VIGIA_BACKEND_URL','VIGIA_TUNNEL_USER','VIGIA_TUNNEL_PASSWORD','VIGIA_SESSION_SECRET','VIGIA_ASSIGNMENTS_JSON','VIGIA_DEMO_USERS_JSON','VIGIA_APP_ORIGIN','VIGIA_AUTH_REDIS_URL','VIGIA_AUTH_REDIS_TOKEN'].sort();
// Ten lines in .env.example include the LOCAL-only opt-in; external deployment has nine keys.
const env=JSON.parse(await readFile(path.join(privateDir,'deployment-env.json'),'utf8'));
const ensure=(ok:unknown,code:string)=>{if(!ok)throw Error(code);};
ensure(Object.keys(env).sort().join(',')===allowed.join(','),'unexpected_private_environment_names');
ensure(!Object.hasOwn(env,'VIGIA_ALLOW_LOCAL_HTTP'),'external_http_opt_in_forbidden');
const users=JSON.parse(env.VIGIA_DEMO_USERS_JSON),passwords=JSON.parse(await readFile(path.join(privateDir,'demo-passwords.json'),'utf8'));
const markers=[env.VIGIA_TUNNEL_PASSWORD,env.VIGIA_SESSION_SECRET,env.VIGIA_AUTH_REDIS_URL,env.VIGIA_AUTH_REDIS_TOKEN,...Object.values(passwords),...Object.values(users).map((u:any)=>u.password_hash)].filter(v=>typeof v==='string'&&v.length>10) as string[];
const safe=(s:string)=>markers.reduce((text,value)=>text.replaceAll(value,'[REDACTED]'),s);
async function run(args:string[],input?:string){
  return new Promise<{code:number;stdout:string;stderr:string}>((resolve,reject)=>{
    const child=spawn(process.execPath,[cli,...args,'--cwd',staging,'--global-config',auth,'--scope','madagasqueiros'],{windowsHide:true,stdio:['pipe','pipe','pipe']});
    let stdout='',stderr='';child.stdout.on('data',c=>{stdout+=String(c);if(stdout.length>4*1024*1024)child.kill();});child.stderr.on('data',c=>{stderr+=String(c);if(stderr.length>4*1024*1024)child.kill();});
    child.once('error',()=>reject(Error('cli_start_failed')));child.once('exit',code=>resolve({code:code??1,stdout,stderr}));
    if(input!==undefined)child.stdin.end(input);else child.stdin.end();
  });
}
try{
  const mode=process.argv[2];
  if(mode==='vars'){
    const selected=process.argv[3]?process.argv[3].split(','):allowed;ensure(selected.every(k=>allowed.includes(k)),'variable_not_allowed');
    const result:unknown[]=[];
    for(const name of selected){const r=await run(['env','add',name,'--environment','production','--sensitive','--force','--yes'],env[name]);
      result.push({name,environment:'production',sensitive:true,exit:r.code});
      if(r.code!==0){await writeFile(path.join(report,'vercel-env-error.log'),safe(r.stderr));throw Error('private_variable_update_failed');}
    }
    await writeFile(path.join(report,'vercel-env-last-update.json'),JSON.stringify({status:'PASS',variables:result,values_logged:false,preview_changed:false},null,2));
    console.log(JSON.stringify({private_variables_updated:selected.length,environment:'production',values_logged:false}));
  }else if(mode==='deploy'){
    // Vercel link may create a development OIDC .env.local. It is not an app dependency.
    const generated=path.join(staging,'.env.local');if(await access(generated).then(()=>true,()=>false))await unlink(generated);
    const r=await run(['deploy','--prod','--yes','--json','--force','--with-cache','--project','vigia-demo-etapa6']);
    await writeFile(path.join(report,'vercel-deploy-last.log'),safe(r.stdout+'\n'+r.stderr));
    ensure(r.code===0,'deployment_failed');
    const history=path.join(report,'vercel-deploy-history.jsonl');const {appendFile}=await import('node:fs/promises');
    await appendFile(history,JSON.stringify({time:new Date().toISOString(),project:'vigia-demo-etapa6',environment:'production',result:safe(r.stdout)})+'\n');
    console.log(safe(r.stdout).slice(0,16000));
  }else if(mode==='env-list'){
    const r=await run(['env','list']);ensure(r.code===0,'env_inventory_failed');
    await writeFile(path.join(report,'vercel-environment-inventory.log'),safe(r.stdout+'\n'+r.stderr));console.log(safe(r.stdout+'\n'+r.stderr));
  }else throw Error('unknown_mode');
}catch(error){const code=error instanceof Error&&/^[a-z_]+$/.test(error.message)?error.message:'sanitized_release_failure';console.log(JSON.stringify({status:'STOPPED',code}));process.exitCode=1;}
