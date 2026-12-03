"""Full-precision observer for the unchanged 27 acceptance predicates."""
import argparse,importlib.util,inspect,json,sys
from pathlib import Path
import numpy as np
p=argparse.ArgumentParser();p.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[2]);p.add_argument('--output',type=Path,required=True);p.add_argument('--seeds',type=int,default=1);p.add_argument('--step',type=int,default=3);a=p.parse_args()
sys.path[:0]=[str(a.root),str(a.root/'scripts')]
sys.argv=[str(a.root/'scripts/prova_correcoes.py'),'--sementes',str(a.seeds),'--passo',str(a.step)]
spec=importlib.util.spec_from_file_location('benchmark_under_audit',a.root/'scripts/prova_correcoes.py');b=importlib.util.module_from_spec(spec);spec.loader.exec_module(b)
rows=[];original=b.crit

def criterion(name,ok,detail):
 v=inspect.currentframe().f_back.f_locals;metrics={}
 if 'falha detectavel' in name:
  metrics={'max_final_minus_plumb_m':float(np.abs(v['dep']['zf']-v['dep']['zp']).max()),'max_consecutive_jump_m':b.saltos(v['dep']),'limit_m':1.0}
 elif 'S aparente de 6' in name:metrics={'active_S_m':v['o']['S'],'max_final_minus_plumb_m':float(np.abs(v['o']['zf']-v['o']['zp']).max()),'limit_m':.5}
 elif 'S da calibracao' in name:metrics={'active_S_m':v['o']['S'],'transport_error_m':b.transporte(v['o']),'error_limit_m':.2,'nominal_S_m':1.95,'S_tolerance_m':.25}
 elif 'histerese:' in name:metrics={'source_switches':v['trocas'],'max_switches':2,'jump_m':b.saltos(v['o']),'jump_limit_m':.35}
 elif 'FOV 75 confirmado, erro' in name:metrics={'transport_error_m':float(v['r']['novo75conf']),'previous_plumb_error_m':float(v['r']['atual75']),'limit_m':.15}
 elif 'FOV 86,6 nao confirmado' in name:metrics={'transport_error_m':float(v['r']['novo86geo']),'previous_error_m':float(v['r']['atual86']),'allowed_increase_m':.03}
 elif 'FOV verdadeiro: recalibrar' in name:metrics={'without_recal_m':float(v['e_off']),'with_recal_m':float(v['e_on']),'limit_m':.2,'allowed_increase_m':.03,'S_m':v['ons'][0]['S']}
 elif 'FOV errado (' in name:metrics={'without_recal_m':float(v['e0']),'with_recal_m':float(v['e1']),'allowed_increase_m':.03}
 elif '1 alerta no evento' in name:metrics={'events_in_window':len(v['dentro']),'events_after_28s':len(v['pos']),'expected_in_window':1,'expected_after_28s':0}
 elif 'icada desliga' in name:metrics={'suspended_samples_after_28_6s':int(v['ic_apos']),'fraction_suspended_during_flight':float(v['ic_tr']),'expected_post_samples':0,'min_flight_fraction':.99}
 elif 'ID trocando' in name:metrics={'events_before_28s':len([x for x in v['o']['alertas'] if x[0]<28]),'expected_events':1}
 elif '75 graus confirmado' in name:metrics={'uncertainty_deg':v['a1']['incerteza_graus'],'warning':v['a1']['aviso'],'limit_deg':2}
 elif 'GeoCalib nao confirmado' in name:metrics={'uncertainty_deg':v['a2']['incerteza_graus'],'margin_m':float(v['m2']),'min_margin_m':.9}
 elif '86,1 graus CONFIRMADO' in name:metrics={'warning':v['a3']['aviso'],'note_present':bool(v['a3']['nota']),'uncertainty_deg':v['a3']['incerteza_graus']}
 elif 'manual NAO confirmado' in name:metrics={'uncertainty_deg':v['a4']['incerteza_graus'],'expected_deg':10}
 elif 'lente de tabuleiro' in name:metrics={'calibrated':v['a5']['calibrado'],'warning':v['a5']['aviso'],'uncertainty_deg':v['a5']['incerteza_graus']}
 elif 'origem nao comprovada' in name:metrics={'calibrated':v['a6']['calibrado'],'uncertainty_deg':v['a6']['incerteza_graus'],'expected_deg':10}
 elif 'foco x homografia' in name:metrics={'focus_divergence_correct_pct':v['a1']['foco_diverge_pct'],'focus_divergence_wrong_pct':v['a2']['foco_diverge_pct'],'uncertainty_policy_unchanged':bool(ok)}
 if not metrics:raise RuntimeError('unobserved_acceptance_criterion:'+name)
 rows.append({'id':len(rows)+1,'name':name,'status':'PASS' if ok else 'FAIL','values':metrics,'original_detail':detail});original(name,ok,detail)
b.crit=criterion
try:b.main()
except SystemExit:pass
assert len(rows)==27
result={'scope':'known synthetic trajectories; actual engine classes; original predicates unchanged','seeds':a.seeds,'step_frames':a.step,'noise_px':b.A.ruido,'pass':sum(r['status']=='PASS' for r in rows),'fail':sum(r['status']=='FAIL' for r in rows),'criteria':rows}
a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_text(json.dumps(result,indent=2,allow_nan=False),encoding='utf8');print(json.dumps({'pass':result['pass'],'fail':result['fail']}))
