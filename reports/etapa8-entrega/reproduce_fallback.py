"""Verify documented local replay fallback without API, Redis, GPU or private environment."""
import argparse,json,os,subprocess,time,urllib.request,urllib.error
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--checkout',type=Path,required=True);p.add_argument('--report',type=Path,required=True);a=p.parse_args();root=a.checkout.resolve();report=a.report.resolve();report.mkdir(exist_ok=True,parents=True)
env={k:v for k,v in os.environ.items() if not k.startswith('VIGIA_')};env['NEXT_TELEMETRY_DISABLED']='1'
def get(path):
 try:
  with urllib.request.urlopen('http://localhost:3177'+path,timeout=2) as r:return r.status,r.read()
 except urllib.error.HTTPError as e:return e.code,e.read()
log=(report/'fallback.log').open('w',encoding='utf8');c=subprocess.Popen(['node','node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port','3177'],cwd=root/'frontend',env=env,stdout=log,stderr=subprocess.STDOUT,creationflags=subprocess.CREATE_NO_WINDOW)
try:
 for i in range(60):
  assert c.poll() is None
  try:
   if get('/')[0]==200:break
  except OSError:time.sleep(.2)
 else:raise AssertionError('startup_timeout')
 code,body=get('/');assert code==200 and b'Visibilidade para cada' in body
 code,body=get('/api/demo/live');live=json.loads(body);assert code==200 and live['state']=='unconfigured' and not live['current']
 assert get('/api/vigia/runs')[0]==401
 code,body=get('/demo/synthetic.json');assert code==200 and len(json.loads(body)['frames'])==360
 result={'status':'PASS','kind':'compiled local Next; replay only, no API/Redis/engine/private env','public_entry':200,'frames':360,'live_state':live['state'],'current':False,'private_without_session':401,'physical_device_tested':False}
finally:
 if c.poll() is None:c.terminate();c.wait(timeout=10)
 log.close()
try:get('/')
except OSError:result['owned_server_closed']=True
else:raise AssertionError('server_remained')
(report/'fallback.json').write_text(json.dumps(result,indent=2));print(json.dumps(result))
