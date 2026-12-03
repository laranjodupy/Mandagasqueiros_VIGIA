"""Clean application checkout reproduction using only the documented runtime overrides.
Does not copy private env/config or reinstall Python/CUDA on the operator's PC.
"""
import argparse,json,os,shutil,subprocess,time,urllib.request,urllib.error
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--checkout',type=Path,required=True);p.add_argument('--runtime-root',type=Path,required=True);p.add_argument('--report',type=Path,required=True);a=p.parse_args()
root=a.checkout.resolve();a.runtime_root=a.runtime_root.resolve();report=a.report.resolve();report.mkdir(parents=True,exist_ok=True)
api_python=a.runtime_root/'.venv-api/Scripts/python.exe';engine_python=a.runtime_root/'.venv-engine/Scripts/python.exe';pwsh=shutil.which('pwsh');assert pwsh and api_python.is_file() and engine_python.is_file()
assert (root/'.git').is_file();assert not (root/'frontend/.env.local').exists();assert not (root/'frontend/.next').exists();assert not (root/'frontend/node_modules').exists()
env={k:v for k,v in os.environ.items() if not k.startswith('VIGIA_')};env.update(NEXT_TELEMETRY_DISABLED='1',PYTHONIOENCODING='utf-8')
commands=[];checks=[]
def command(label,args,cwd=root,extra=None):
 with (report/(label+'.log')).open('w',encoding='utf8') as log:r=subprocess.run(args,cwd=cwd,env=env if extra is None else {**env,**extra},stdout=log,stderr=subprocess.STDOUT,timeout=180,creationflags=subprocess.CREATE_NO_WINDOW)
 commands.append({'name':label,'exit':r.returncode});return r.returncode
front=root/'frontend'
code=command('npm-ci-offline',[pwsh,'-NoProfile','-Command','npm ci --offline --no-audit --fund=false'],front)
if code:code=command('npm-ci-registry',[pwsh,'-NoProfile','-Command','npm ci --prefer-offline --no-audit --fund=false'],front)
assert code==0,'dependency_install_failed'
for label,text in [('frontend-tests','npm test'),('typecheck','npm run typecheck'),('build','npm run build')]:assert command(label,[pwsh,'-NoProfile','-Command',text],front)==0,label
assert command('python-tests',[str(engine_python),'-m','pytest','-q'],extra={'PYTHONPATH':str(a.runtime_root/'.venv-api/Lib/site-packages')})==0
out=root/'saida/candidate-demo';out.mkdir();shutil.copyfile(root/'saida_sint5/sintetico_5_calib.json',out/'sintetico_5_calib.json')
args=[str(api_python),'scripts/demo_candidate.py','--api-python',str(api_python),'--engine-python',str(engine_python),'--source','sintetico_5.mp4','--calibration','sintetico_5','--output','saida/candidate-demo','--device','cuda','--headless','--public-synthetic','--max-frames','300','--seconds','75']

def request(url,method='GET'):
 try:
  with urllib.request.urlopen(urllib.request.Request(url,method=method),timeout=3) as r:return r.status,r.read()
 except urllib.error.HTTPError as e:return e.code,e.read()

log=(report/'launcher.log').open('w',encoding='utf8');child=subprocess.Popen(args,cwd=root,env=env,stdout=log,stderr=subprocess.STDOUT,creationflags=subprocess.CREATE_NO_WINDOW)
try:
 deadline=time.monotonic()+55
 while time.monotonic()<deadline:
  assert child.poll() is None,'launcher_ended_early'
  try:
   if request('http://localhost:3177')[0]==200:break
  except OSError:pass
  time.sleep(.3)
 else:raise RuntimeError('frontend_not_ready')
 status,html=request('http://localhost:3177');assert status==200 and b'Visibilidade para cada' in html and b'type="password"' not in html;checks.append({'public_entry':200,'login_required':False})
 assert request('http://localhost:3177/operacao')[0]==200;checks.append({'protected_form':200})
 assert request('http://localhost:3177/api/vigia/runs')[0]==401;checks.append({'private_data_without_session':401})
 assert request('http://localhost:3177/api/demo/live?run_id=invalid')[0]==400;checks.append({'public_parameter_manipulation':400})
 assert request('http://localhost:3177/api/demo/live','POST')[0]==405;checks.append({'public_write':405})
 code,body=request('http://localhost:3177/demo/synthetic.json');replay=json.loads(body);assert code==200 and len(replay['frames'])==360;assert all(isinstance(person,list) for f in replay['frames'] for person in f['people']);checks.append({'replay_frames':len(replay['frames']),'person_ids':False})
 deadline=time.monotonic()+65;finished=None
 while time.monotonic()<deadline:
  runs=json.loads(request('http://127.0.0.1:8027/api/v1/runs')[1]);run=next(v for v in runs if v['camera_id'].startswith('etapa7-synthetic-'))
  state=json.loads(request('http://127.0.0.1:8027/api/v1/status?run_id='+run['run_id'])[1])
  live=json.loads(request('http://localhost:3177/api/demo/live')[1]);assert 'run_id' not in live and 'people' not in live
  if state['state']=='finished':finished=state;assert not live['current'];break
  time.sleep(.5)
 assert finished and finished['latest_frame_id']==299 and finished['metrics_available'],'source_not_finished'
 checks.append({'finite_source_frames':300,'finished':True,'metrics_available':True,'public_after_finish_current':False})
 assert child.wait(timeout=85)==0;log.close()
 for url in ['http://localhost:3177','http://127.0.0.1:8027/api/v1/health']:
  try:request(url)
  except OSError:continue
  raise RuntimeError('owned_service_remained')
 result={'status':'PASS','checkout_commit':subprocess.check_output(['git','rev-parse','HEAD'],cwd=root,text=True).strip(),'scope':'clean Git worktree, fresh node_modules/.next, no private .env; existing validated Python/CUDA runtimes reused explicitly','commands':commands,'checks':checks,'source_mode':'finite recorded synthetic video, real YOLO/CUDA; not physical camera','private_configuration_copied':False,'owned_services_closed':True}
 (report/'clean-reproduction.json').write_text(json.dumps(result,indent=2));print(json.dumps(result))
finally:
 if child.poll() is None:child.terminate();child.wait(timeout=10)
 log.close()
