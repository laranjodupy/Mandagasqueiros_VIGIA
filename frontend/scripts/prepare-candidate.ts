/** Local preparation only: no provider request and no secret transport. */
import fs from 'node:fs/promises';import path from 'node:path';import nextEnv from '@next/env';
const root=process.cwd(),report=path.resolve(process.env.VIGIA_PREPARE_REPORT_DIR??'../reports/etapa8-entrega'),stage=path.resolve(process.env.VIGIA_PREPARE_DIR??'../reports/etapa8-entrega/local/deployment-source');
if(await fs.readdir(stage).then(items=>items.length>0,()=>false))throw Error('staging_directory_must_be_empty');
await fs.mkdir(stage,{recursive:true});await fs.mkdir(report,{recursive:true});
nextEnv.loadEnvConfig(process.env.VIGIA_AUDIT_ENV_DIR??root,false,{info(){},error(){}},true);
const markers=Object.entries(process.env).filter(([k,v])=>/^VIGIA_.*(TOKEN|PASSWORD|SECRET|REDIS_URL)$/.test(k)&&v&&v.length>15).map(([,v])=>v!);
const files:string[]=[];
async function copy(relative:string){const from=path.join(root,relative),stat=await fs.lstat(from);if(stat.isSymbolicLink())throw Error('symlink_refused');const to=path.join(stage,relative);if(stat.isDirectory()){await fs.mkdir(to,{recursive:true});for(const entry of await fs.readdir(from))await copy(path.join(relative,entry));}else{const body=await fs.readFile(from);if(markers.some(m=>body.includes(Buffer.from(m))))throw Error('private_marker_in_source');await fs.mkdir(path.dirname(to),{recursive:true});await fs.writeFile(to,body);files.push(relative.replaceAll('\\','/'));}}
for(const dir of ['app','lib','public'])await copy(dir);
for(const file of ['package.json','package-lock.json','next.config.ts','tsconfig.json','next-env.d.ts','.vercelignore'])await copy(file);
await fs.writeFile(path.join(report,'deployment-source.json'),JSON.stringify({status:'PREPARED_NOT_UPLOADED',kind:'explicit public-source allowlist; no env/session/tunnel/Redis values; private routes fail closed unconfigured',files,private_marker_hits:0,destination_candidate:'madagasqueiros/vigia-demo-etapa6; requires authenticated provider access',anonymous_deployment:'auto-review rejected; not retried',preview_secrets_copied:false},null,2));
console.log(JSON.stringify({status:'PREPARED_NOT_UPLOADED',files:files.length,private_marker_hits:0}));
