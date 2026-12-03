"""Real HTTP contract QA against the isolated candidate API. Synthetic payloads only."""
import copy,json,time,statistics,math
from pathlib import Path
import httpx
ROOT=Path(__file__).resolve().parents[2]
REPORT=ROOT/'reports/etapa7-integracao'
checks=[]
with httpx.Client(base_url='http://127.0.0.1:8027',timeout=5) as c:
 def check(name,method,url,code,**kwargs):
  r=c.request(method,url,**kwargs);assert r.status_code==code,(name,r.status_code,r.text[:120]);checks.append({'name':name,'status':r.status_code});return r
 P='/api/v1/'
 check('health','GET',P+'health',200)
 check('swagger','GET','/docs',200)
 spec=check('openapi','GET','/openapi.json',200).json()
 operations=sum(k in {'get','post','put','patch','delete','head','options'} for v in spec['paths'].values() for k in v)
 def new(camera='qa7-contract',mode='simulation'):return check('create '+mode,'POST',P+'runs',201,json={'camera_id':camera,'source_mode':mode}).json()['run_id']
 rid=new();q={'run_id':rid}
 assert check('waiting','GET',P+'status',200,params=q).json()['state']=='waiting'
 check('waiting latest','GET',P+'telemetry/latest',404,params=q)
 frame=json.loads((ROOT/'examples/frame.json').read_text())
 check('telemetry','POST',P+'telemetry',200,json={'run_id':rid,'frame':frame})
 check('idempotent telemetry','POST',P+'telemetry',200,json={'run_id':rid,'frame':frame})
 old=copy.deepcopy(frame);old['frame_id']-=1
 check('older frame','POST',P+'telemetry',409,json={'run_id':rid,'frame':old})
 bad=copy.deepcopy(frame);bad['timestamp_ms']+=1
 check('same frame conflict','POST',P+'telemetry',409,json={'run_id':rid,'frame':bad})
 check('bad UUID','GET',P+'status',422,params={'run_id':'invalid'})
 check('bad telemetry','POST',P+'telemetry',422,json={'run_id':rid,'frame':{}})
 event=json.loads((ROOT/'examples/alert.json').read_text());event['clip']=None
 first=check('new alert','POST',P+'alerts',201,json={'run_id':rid,'event':event}).json()
 retry=check('alert retry','POST',P+'alerts',200,json={'run_id':rid,'event':event}).json();assert first['event_id']==retry['event_id']
 other=new('qa7-isolated')
 assert check('isolated list','GET',P+'alerts',200,params={'run_id':other}).json()==[]
 check('cross-run event','GET',P+'alerts/'+first['event_id'],404,params={'run_id':other})
 check('pending clip','GET',P+'alerts/'+first['event_id']+'/clip',404,params=q)
 lost=copy.deepcopy(frame);lost['frame_id']+=1;lost['timestamp_ms']+=33;lost['vision']['load']['status']='lost';lost['risk']['risk'].update(status='indeterminate',level='none',person_ids=[],assessment='unavailable');lost['risk']['zones']=[{'level':'red','polygon':[]},{'level':'yellow','polygon':[]}];lost['risk']['signals']=[]
 check('lost load','POST',P+'telemetry',200,json={'run_id':rid,'frame':lost})
 assert check('lost latest','GET',P+'telemetry/latest',200,params=q).json()['telemetry']['frame']['risk']['risk']['level']=='none'
 time.sleep(5.2)
 assert check('stale','GET',P+'status',200,params=q).json()['state']=='stale'
 recovered=copy.deepcopy(frame);recovered['frame_id']+=2;recovered['timestamp_ms']+=66
 check('recovery','POST',P+'telemetry',200,json={'run_id':rid,'frame':recovered})
 assert check('receiving after recovery','GET',P+'status',200,params=q).json()['state']=='receiving'
 metrics=json.loads((ROOT/'examples/metrics.json').read_text())
 check('metrics','POST',P+'metrics',200,json={'run_id':rid,'metrics':metrics})
 check('finish','POST',P+'runs/'+rid+'/finish',200)
 check('finish idempotent','POST',P+'runs/'+rid+'/finish',200)
 assert check('finished','GET',P+'status',200,params=q).json()['state']=='finished'
 camera=new('qa7-camera-contract','camera')
 check('camera telemetry','POST',P+'telemetry',200,json={'run_id':camera,'frame':frame})
 check('camera finish','POST',P+'runs/'+camera+'/finish',200)
 check('isolation finish','POST',P+'runs/'+other+'/finish',200)
 times=[]
 for _ in range(40):
  start=time.perf_counter_ns();r=c.get(P+'health');r.raise_for_status();times.append((time.perf_counter_ns()-start)/1e6)
 result={'status':'PASS','kind':'real HTTP API; synthetic fixtures, not real camera','checks':checks,'openapi_operations':operations,'rtt_local':{'unit':'ms','n':len(times),'median':statistics.median(times),'p95':sorted(times)[math.ceil(.95*len(times))-1],'method':'sequential HTTP GET /health including body, persistent httpx connection; Windows loopback','samples':times}}
 (REPORT/'api-qa.json').write_text(json.dumps(result,indent=2),encoding='utf8');print(json.dumps({'status':'PASS','checks':len(checks),'operations':operations,'rtt_n':len(times)}))
