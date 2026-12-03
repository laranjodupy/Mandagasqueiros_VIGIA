"""Start the single Next candidate entry with an isolated local API and optional source.
Camera URLs stay on the PC. Public opt-in applies only to explicitly synthetic files.
"""
import argparse
import json
import os
from pathlib import Path
import secrets
import socket
import subprocess
import sys
import time
from urllib.request import urlopen
from uuid import uuid4
ROOT = Path(__file__).resolve().parents[1]
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--source')
    p.add_argument('--mode', choices=['arquivo','camera'], default='arquivo')
    p.add_argument('--device',choices=['cuda','cpu','auto'],default='cuda')
    p.add_argument('--headless',action='store_true')
    p.add_argument('--max-frames',type=int)
    p.add_argument('--calibration',default='sintetico_5')
    p.add_argument('--output',default='saida/candidate')
    p.add_argument('--public-synthetic',action='store_true')
    p.add_argument('--env-file',type=Path,help='Ignored private JSON server environment; optional protected login')
    p.add_argument('--api-python',default=str(ROOT/'.venv-api/Scripts/python.exe'))
    p.add_argument('--engine-python',default=str(ROOT/'.venv-engine/Scripts/python.exe'))
    p.add_argument('--seconds',type=int,default=600)
    a=p.parse_args()
    if not 10<=a.seconds<=3600:p.error('--seconds must be 10..3600')
    if a.max_frames is not None and (not a.source or not 1<=a.max_frames<=100000):p.error('--max-frames requires a source and a value in 1..100000')
    if a.public_synthetic and (a.mode!='arquivo' or not a.source or not Path(a.source).is_file()):p.error('public synthetic opt-in requires a local synthetic file, never a camera/URL')
    if a.source and not (Path(a.output)/(a.calibration+'_calib.json')).is_file():p.error('prepare a compatible calibration in --output before starting the source')
    if not Path(a.api_python).is_file():p.error('API Python not found; use --api-python or install .venv-api')
    if not (ROOT/'frontend/.next/BUILD_ID').is_file():p.error('run npm ci and npm run build in frontend first')
    for port in [8027,3177]:
        with socket.socket() as s:
            if s.connect_ex(('127.0.0.1',port))==0:p.error(f'port {port} already in use; no process was replaced')
    env={**os.environ,'NEXT_TELEMETRY_DISABLED':'1','PYTHONIOENCODING':'utf-8'}
    if a.env_file:
        values=json.loads(a.env_file.read_text(encoding='utf-8-sig'))
        allowed={'VIGIA_AUTH_REDIS_URL','VIGIA_AUTH_REDIS_TOKEN','VIGIA_DEMO_USERS_JSON','VIGIA_ASSIGNMENTS_JSON'}
        if not isinstance(values,dict) or set(values)-allowed or not all(isinstance(v,str) for v in values.values()):p.error('private JSON contains unsupported names')
        env.update(values)
    env.update(VIGIA_BACKEND_URL='http://127.0.0.1:8027/api/v1',VIGIA_ALLOW_LOCAL_HTTP='1',VIGIA_TUNNEL_USER='local-candidate',VIGIA_TUNNEL_PASSWORD=secrets.token_urlsafe(32),VIGIA_SESSION_SECRET=secrets.token_urlsafe(48),VIGIA_APP_ORIGIN='http://localhost:3177')
    env['VIGIA_PUBLIC_DEMO_RUN']=''  # prevent .env.local from restoring an old public binding
    children=[]
    try:
        children.append(subprocess.Popen([a.api_python,'-m','uvicorn','app.main:app','--host','127.0.0.1','--port','8027'],cwd=ROOT,env=env))
        def get(resource):
            with urlopen('http://127.0.0.1:8027/api/v1/'+resource,timeout=2) as r:return json.load(r)
        for _ in range(50):
            try:
                if get('health')['status']=='ok':break
            except Exception:time.sleep(.1)
        else:raise RuntimeError('candidate_api_unavailable')
        if a.source:
            camera=('etapa7-synthetic-' if a.public_synthetic else 'candidate-source-')+uuid4().hex[:10]
            command=[a.engine_python,'demo_integrada_v3.py','--video',a.source,'--fonte',a.mode,'--calib-nome',a.calibration,'--modelo','yolo26n.pt','--device',a.device,'--largura-carga','0.6','--saida',a.output,'--reusar-calib','--dump','--api-url','http://127.0.0.1:8027','--camera-id',camera]
            if a.headless:command.append('--headless')
            if a.max_frames is not None:command.extend(['--max-frames',str(a.max_frames)])
            children.append(subprocess.Popen(command,cwd=ROOT,env=env))
            for _ in range(150):
                runs=[r for r in get('runs') if r['camera_id']==camera]
                if runs:
                    if a.public_synthetic:env['VIGIA_PUBLIC_DEMO_RUN']=json.dumps({k:runs[0][k] for k in ['run_id','camera_id','created_at']}|{'synthetic':True})
                    break
                if children[-1].poll() is not None:raise RuntimeError('source_ended_before_run')
                time.sleep(.1)
            else:raise RuntimeError('run_not_created')
        children.append(subprocess.Popen(['node',str(ROOT/'frontend/node_modules/next/dist/bin/next'),'start','--hostname','127.0.0.1','--port','3177'],cwd=ROOT/'frontend',env=env))
        print('Candidate: http://localhost:3177 ; protected: /operacao ; local only',flush=True)
        deadline=time.monotonic()+a.seconds
        while time.monotonic()<deadline and children[0].poll() is None and children[-1].poll() is None:time.sleep(.2)
    except KeyboardInterrupt:pass
    finally:
        for child in reversed(children):
            if child.poll() is None:
                child.terminate()
                try:child.wait(timeout=8)
                except subprocess.TimeoutExpired:child.kill();child.wait(timeout=3)
if __name__=='__main__':main()
