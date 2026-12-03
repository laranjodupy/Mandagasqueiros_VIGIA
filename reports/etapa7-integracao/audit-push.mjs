// Audit credential markers in memory; output contains counts only.
import fs from 'node:fs';import cp from 'node:child_process';import path from 'node:path';import nextEnv from '../../frontend/node_modules/@next/env/dist/index.js';
const root=process.cwd(),original=process.env.VIGIA_AUDIT_ENV_DIR??path.resolve('frontend');
nextEnv.loadEnvConfig(original,false,{info(){},error(){}},true);
const markers=Object.entries(process.env).filter(([k,v])=>/^VIGIA_.*(TOKEN|SECRET|PASSWORD|USERS_JSON|REDIS_URL)$/.test(k)&&v&&v.length>15).map(([,v])=>v);
for(const raw of [...markers]){try{for(const u of Object.values(JSON.parse(raw)))if(u?.password_hash)markers.push(u.password_hash);}catch{}}
const names=cp.execFileSync('git',['diff','--name-only','--diff-filter=ACM','origin/front-+-ApiRestFull','HEAD'],{encoding:'utf8'}).trim().split(/\r?\n/).filter(Boolean);
const hits=[];let scanned=0;for(const file of names){if(/(^|\/)\.env(?!\.example$)/.test(file))hits.push({file,kind:'private filename'});const body=fs.readFileSync(file);scanned++;if(markers.some(m=>body.includes(Buffer.from(m))))hits.push({file,kind:'credential marker'});if(body.includes(Buffer.from('-----BEGIN PRIVATE KEY-----')))hits.push({file,kind:'private key'});}
const result={status:hits.length?'FAIL':'PASS',commit:cp.execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),files_scanned:scanned,private_marker_hits:hits.length,hits,private_values_and_private_file_hashes_logged:false};fs.writeFileSync(process.argv[2]??'reports/etapa7-integracao/pre-push-secret-scan.json',JSON.stringify(result,null,2));console.log(JSON.stringify({status:result.status,files_scanned:scanned,hits:hits.length}));if(hits.length)process.exitCode=1;
