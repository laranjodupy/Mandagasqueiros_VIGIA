"""Camera/URL pipeline QA with explicit paced-video capture_factory, not hardware."""
import json,os,subprocess,time,shutil
from pathlib import Path
from urllib.request import urlopen
ROOT=Path(__file__).resolve().parents[2];REPORT=ROOT/'reports/etapa7-integracao';OUT=REPORT/'local/camera-simulated';OUT.mkdir(parents=True,exist_ok=False)
shutil.copyfile(ROOT/'saida_sint5/sintetico_5_calib.json',OUT/'qa7-live_calib.json')
engine=ROOT.parent/'Mandagasqueiros_VIGIA/.venv-engine/Scripts/python.exe'
args=[str(engine),'scripts/valida_live_controlado.py','--video','sintetico_5.mp4','--saida',str(OUT),'--calib-nome','qa7-live','--max-frames','70','--falha-apos','60','--falha-s','6','--timeout-sem-imagem','2','--api-url','http://127.0.0.1:8027','--camera-id','qa7-camera-simulated']
start=time.monotonic()
with (REPORT/'camera-simulated.log').open('w',encoding='utf8') as log:r=subprocess.run(args,cwd=ROOT,env={**os.environ,'PYTHONIOENCODING':'utf-8','PYTHONPATH':str(ROOT)},stdout=log,stderr=subprocess.STDOUT,timeout=65,creationflags=subprocess.CREATE_NO_WINDOW)
frames=[json.loads(l) for l in (OUT/'frames.jsonl').read_text().splitlines()]
missing=[f for f in frames if f['vision']['load']['status']=='lost' and f['risk']['risk']['status']=='indeterminate' and f['risk']['risk']['level']=='none']
recover=bool(missing and any(f['frame_id']>missing[0]['frame_id'] and f['vision']['load']['status']=='tracking' for f in frames))
with urlopen('http://127.0.0.1:8027/api/v1/runs') as response:runs=json.load(response)
run=next(v for v in runs if v['camera_id']=='qa7-camera-simulated')
result={'status':'PASS' if r.returncode==0 and missing and recover else 'FAIL','kind':'real pipeline and HTTP; simulated paced camera capture_factory, not USB/MJPEG/RTSP hardware','exit':r.returncode,'run':run,'dump_frames':len(frames),'missing_indeterminate_frames':len(missing),'recovered_tracking':recover,'wall_elapsed_s':time.monotonic()-start}
(REPORT/'camera-simulated.json').write_text(json.dumps(result,indent=2));print(json.dumps(result))
