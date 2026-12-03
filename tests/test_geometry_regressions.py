"""Outcome regressions: no thresholds or ground truth modified to pass."""
import importlib.util
from pathlib import Path
import sys
import numpy as np
import pytest
from engine.geo3d import Geo3D,AlturaGancho
from engine.icada import Icada

@pytest.fixture(scope='module')
def trajectory():
    root=Path(__file__).resolve().parents[1];before=list(sys.argv)
    sys.path.insert(0,str(root/'scripts'))
    try:
        sys.argv=['geometry-regression']
        spec=importlib.util.spec_from_file_location('geometry_fixture',root/'scripts/prova_correcoes.py')
        m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
    finally:sys.argv=before
    return m

def test_landing_does_not_rearm_at_old_manual_plumb():
    detector=Icada([300.,400.],(500.,300.),450.,1.,tem_prumo=True)
    detector.on=True
    # A stable new support location whose base is above the OLD plumb pixel.
    for i in range(20):detector.atualizar(i*.1,800.,150.,200.,100.,.4,(5.,2.))
    assert not detector.on
    assert detector.prumo_px==[300.,400.]
    for i in range(20,40):
        on,_=detector.atualizar(i*.1,800.,150.,200.,100.,.4,(5.,2.));assert not on
    on,_=detector.atualizar(4.1,800.,120.,170.,100.,.8,(5.,2.));assert on

def test_vertical_motion_prevents_false_support_even_with_stationary_xy():
    detector=Icada([300.,400.],(0.,0.),450.,1.)
    detector.on=True
    for i in range(18):
        on,_=detector.atualizar(i*.1,700.,300.,300.,100.,.7-.02*i,(2.,2.));assert on

def test_pose_inconsistent_fov_does_not_recalibrate_cable(trajectory):
    b=trajectory;g=Geo3D(b.av.QUAD,(4.,6.),1920,1080,fov_graus=86.6)
    assert g.reprojection_error_px>9
    estimator=AlturaGancho(g,.8,.3)
    assert estimator.recal_bloqueio=='reprojecao_inconsistente'
    before=estimator.S
    for i in range(20):estimator._recalibrar(900.,600.,(900.,400.),.5,True)
    assert estimator.S==before and estimator.versao==0

def test_correct_pose_tolerates_subpixel_reference_noise(trajectory):
    b=trajectory
    for seed in range(5):
        quad=b.av.QUAD+np.random.default_rng(seed).normal(0,.3,b.av.QUAD.shape)
        g=Geo3D(quad,(4.,6.),1920,1080,fov_graus=75)
        assert g.reprojection_error_px<9
        assert AlturaGancho(g,1.95,.3).recal_bloqueio is None

@pytest.mark.parametrize('scene',['afasta_e_devolve','aproxima'])
def test_correct_fov_transport_accuracy_and_continuity(trajectory,scene):
    b=trajectory;o=b.simular(b.cena(scene),confirmado=True)
    assert b.transporte(o)<=.15
    assert np.mean(o['ic'][(o['t']>=4)&(o['t']<=24)])>=.99

def test_changed_cable_model_does_not_keep_old_filter_bias(trajectory):
    b=trajectory;fr=b.cena('aproxima')
    o=b.simular(fr,confirmado=True,hook0=b.hook_em(fr[0],.8),recal=True)
    assert b.transporte(o)<=.2
    assert o['S'] is not None and abs(o['S']-1.95)<.25

def test_support_reference_rejects_single_bbox_outlier():
    detector=Icada([300.,400.],(500.,300.),450.,1.)
    detector.on=True
    detector.hist=[(i*.1,5.,2.,.4) for i in range(11)]
    detector.base_hist=[(i*.1,200.) for i in range(11)]
    on,reanchored=detector.atualizar(1.1,800.,150.,212.,100.,.4,(5.,2.))
    assert reanchored and not on
    on,_=detector.atualizar(1.2,800.,150.,200.,100.,.4,(5.,2.))
    assert not on

def test_nonfinite_pose_residual_fails_closed_for_recalibration(trajectory):
    b=trajectory;g=Geo3D(b.av.QUAD,(4.,6.),1920,1080,fov_graus=75)
    g.reprojection_error_px=float('nan')
    assert AlturaGancho(g,1.95,.3).recal_bloqueio is not None
