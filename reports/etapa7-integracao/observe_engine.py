"""Observe the unchanged candidate motor. Only summary-time EMA samples are copied."""
import inspect,json,math,os,statistics,sys,time,shutil
from pathlib import Path
from uuid import uuid4
from urllib.request import urlopen
ROOT=Path(__file__).resolve().parents[2];sys.path.insert(0,str(ROOT));os.chdir(ROOT)
REPORT=ROOT/'reports/etapa7-integracao';OUT=REPORT/'local/real-engine';OUT.mkdir(parents=True,exist_ok=False)
shutil.copyfile(ROOT/'saida_sint5/sintetico_5_calib.json',OUT/'sintetico_5_calib.json')
import torch,cv2
assert torch.cuda.is_available()
(REPORT/'hardware.json').write_text(json.dumps({'python':sys.version,'torch':torch.__version__,'cuda_runtime':torch.version.cuda,'cuda_available':True,'gpu':torch.cuda.get_device_name(0),'opencv':cv2.__version__,'source':'synthetic recorded sintetico_5.mp4','ground_truth_scope':'geometry source exists; no validated YOLO identity matching for precision/recall'},indent=2))
from engine import pipeline
samples=[];mean=statistics.mean

def observe_mean(values,*args,**kwargs):
 caller=inspect.currentframe().f_back
 m=caller.f_locals.get('m')
 if caller.f_code.co_filename.endswith('pipeline.py') and isinstance(m,dict) and m.get('fps') is values:samples.extend(values)
 return mean(values,*args,**kwargs)
statistics.mean=observe_mean
camera='etapa7-synthetic-'+uuid4().hex[:10]
(REPORT/'engine-camera.json').write_text(json.dumps({'camera_id':camera,'kind':'real YOLO CUDA; finite synthetic file; not camera'}))
sys.argv=['candidate-engine','--video','sintetico_5.mp4','--fonte','arquivo','--calib-nome','sintetico_5','--modelo','yolo26n.pt','--device','cuda','--reusar-calib','--headless','--largura-carga','0.6','--saida',str(OUT),'--dump','--api-url','http://127.0.0.1:8027','--camera-id',camera]
start=time.monotonic();pipeline.main();elapsed=time.monotonic()-start
statistics.mean=mean
with urlopen('http://127.0.0.1:8027/api/v1/runs') as r:runs=json.load(r)
run=next(r for r in runs if r['camera_id']==camera)
with urlopen('http://127.0.0.1:8027/api/v1/status?run_id='+run['run_id']) as r:status=json.load(r)
summary=json.loads((OUT/'resumo.json').read_text())
result={'status':'PASS' if status['state']=='finished' else 'FAIL','run':run,'api_status':status,'summary':summary,'wall_elapsed_s':elapsed,'throughput_frames_per_wall_s':summary['frames']/elapsed,'fps_ema':{'unit':'frames/s','n':len(samples),'median':statistics.median(samples) if samples else None,'p95':sorted(samples)[math.ceil(.95*len(samples))-1] if samples else None,'method':'copy existing motor EMA samples only when it calculates final summary; no per-frame tracing or algorithm change'},'precision_recall':'not calculated: no validated detector-to-ground-truth correspondence','exit':0}
(REPORT/'real-engine.json').write_text(json.dumps(result,indent=2));print('REAL_ENGINE_COMPLETED',json.dumps({'frames':summary['frames'],'events':summary['alertas_criticos'],'n_fps':len(samples)}),flush=True)
