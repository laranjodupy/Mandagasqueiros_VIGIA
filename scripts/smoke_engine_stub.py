"""Teste controlado 2D com vídeo gravado e detecções simuladas (não é teste de YOLO/3D).
Execute no ambiente do motor, com API local iniciada: python scripts/smoke_engine_stub.py
"""
import json
import os
import sys
import tempfile
import types
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import numpy as np


class Array:
    def __init__(self, values): self.a = np.array(values)
    def cpu(self): return self
    def numpy(self): return self.a
    def int(self): return self
    def tolist(self): return self.a.tolist()


class Boxes:
    def __init__(self):
        # Coordenadas no crop do deck (origem 383,506); pé global em (960,687).
        self.xyxy = Array([[557, 34, 597, 181]])
        self.id = Array([3])
        self.conf = Array([.95])
    def __len__(self): return 1


class FakeYOLO:
    def __init__(self, *args): pass
    def track(self, *args, **kwargs): return [types.SimpleNamespace(boxes=Boxes())]


def main():
    os.chdir(ROOT)
    sys.modules['ultralytics'] = types.SimpleNamespace(YOLO=FakeYOLO)
    from engine import pipeline
    from integration.publisher import Publisher
    url = os.getenv('VIGIA_API_URL', 'http://127.0.0.1:8000').rstrip('/')
    # Nome inequívoco para não confundir essa execução com uma avaliação de IA real.
    class TestPublisher(Publisher):
        def __init__(self, *args, **kwargs):
            kwargs['source_mode'] = 'simulation'
            super().__init__(*args, **kwargs)
    pipeline.Publisher = TestPublisher
    with tempfile.TemporaryDirectory(prefix='vigia_smoke_') as directory:
        out = Path(directory)
        (out/'sintetico_5_calib.json').write_bytes((ROOT/'saida_sint5/sintetico_5_calib.json').read_bytes())
        sys.argv = ['smoke_engine_stub', '--video', 'sintetico_5.mp4', '--device', 'cpu', '--saida', directory,
                    '--largura-carga', '0.6', '--reusar-calib', '--headless', '--max-frames', '38', '--dump', '--ja-icada', '--sem-3d',
                    '--api-url', url, '--camera-id', 'smoke-stub']
        pipeline.main()
    def get(path):
        with urlopen(url+'/api/v1/'+path, timeout=5) as response: return json.load(response)
    runs = [r for r in get('runs') if r['camera_id']=='smoke-stub']
    assert runs, 'Nenhuma execução controlada registrada'
    rid = runs[-1]['run_id']; q = '?run_id='+rid
    status=get('status'+q); assert status['latest_frame_id']==37 and status['metrics_available']
    events=get('alerts'+q); assert events, 'Nenhum alerta disparado; confira a versão do tracker'
    with urlopen(url+'/api/v1/alerts/'+events[0]['event_id']+'/clip'+q, timeout=5) as response:
        assert response.read(1), 'Clipe vazio'
    print('SMOKE CONTROLADO OK: vídeo, alerta, métricas, clipe. Não valida YOLO.')

if __name__=='__main__': main()
