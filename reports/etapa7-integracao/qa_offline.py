"""Separate real CUDA smoke with unreachable HTTP target: finite and bounded."""
import json,os,subprocess,time,shutil,socket
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];REPORT=ROOT/'reports/etapa7-integracao';OUT=REPORT/'local/offline-engine';OUT.mkdir(parents=True,exist_ok=False)
shutil.copyfile(ROOT/'saida_sint5/sintetico_5_calib.json',OUT/'sintetico_5_calib.json')
with socket.socket() as sock:sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
engine=ROOT.parent/'Mandagasqueiros_VIGIA/.venv-engine/Scripts/python.exe'
args=[str(engine),'demo_integrada_v3.py','--video','sintetico_5.mp4','--fonte','arquivo','--calib-nome','sintetico_5','--modelo','yolo26n.pt','--device','cuda','--reusar-calib','--headless','--max-frames','40','--largura-carga','0.6','--saida',str(OUT),'--dump','--api-url',f'http://127.0.0.1:{port}','--camera-id','qa7-offline-synthetic']
start=time.monotonic()
with (REPORT/'offline-engine.log').open('w',encoding='utf8') as log:r=subprocess.run(args,cwd=ROOT,env={**os.environ,'PYTHONIOENCODING':'utf-8'},stdout=log,stderr=subprocess.STDOUT,timeout=50,creationflags=subprocess.CREATE_NO_WINDOW)
summary=json.loads((OUT/'resumo.json').read_text());elapsed=time.monotonic()-start
assert r.returncode==0 and summary['frames']==40
result={'status':'PASS','kind':'real YOLO CUDA on synthetic file; separate unreachable loopback API; not production outage','frames':summary['frames'],'exit':r.returncode,'wall_elapsed_s':elapsed,'bounded_timeout_s':50,'local_summary_retained':True,'http_delivery':'unavailable; loss expected and logged; no remote run claimed'}
(REPORT/'offline-engine.json').write_text(json.dumps(result,indent=2));print(json.dumps(result))
