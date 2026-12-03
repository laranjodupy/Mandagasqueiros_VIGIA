"""Native Q-key QA. A finite synthetic video is used; no physical camera."""
import json,os,subprocess,shutil,time
from pathlib import Path
from urllib.request import urlopen
ROOT=Path(__file__).resolve().parents[2];REPORT=ROOT/'reports/etapa7-integracao';OUT=REPORT/'local/quit-key';OUT.mkdir(parents=True,exist_ok=False)
shutil.copyfile(ROOT/'saida_sint5/sintetico_5_calib.json',OUT/'sintetico_5_calib.json')
engine=ROOT.parent/'Mandagasqueiros_VIGIA/.venv-engine/Scripts/python.exe'
args=[str(engine),'demo_integrada_v3.py','--video','sintetico_5.mp4','--fonte','arquivo','--calib-nome','sintetico_5','--modelo','yolo26n.pt','--device','cuda','--reusar-calib','--max-frames','700','--largura-carga','0.6','--saida',str(OUT),'--dump','--api-url','http://127.0.0.1:8027','--camera-id','qa7-quit-key-synthetic']
start=time.monotonic()
with (REPORT/'quit-key.log').open('w',encoding='utf8') as log:r=subprocess.run(args,cwd=ROOT,env={**os.environ,'PYTHONIOENCODING':'utf-8','VIGIA_EVIDENCE_ROOT':str(ROOT/'data/evidence-etapa7')},stdout=log,stderr=subprocess.STDOUT,timeout=85,creationflags=subprocess.CREATE_NO_WINDOW)
summary=json.loads((OUT/'resumo.json').read_text())
with urlopen('http://127.0.0.1:8027/api/v1/runs') as response:runs=json.load(response)
run=next(v for v in runs if v['camera_id']=='qa7-quit-key-synthetic')
with urlopen('http://127.0.0.1:8027/api/v1/status?run_id='+run['run_id']) as response:status=json.load(response)
delivered=(REPORT/'q-key-sent.json').is_file()
result={'status':('PASS' if r.returncode==0 and 0<summary['frames']<700 and status['state']=='finished' and status['metrics_available'] else 'FAIL') if delivered else 'BLOCKED','kind':'bounded native window test; finite synthetic source; real YOLO CUDA','q_key_sent':delivered,'exit':r.returncode,'frames':summary['frames'],'configured_limit':700,'run':run,'api_status':status,'wall_elapsed_s':time.monotonic()-start}
(REPORT/'quit-key.json').write_text(json.dumps(result,indent=2));print(json.dumps(result))
