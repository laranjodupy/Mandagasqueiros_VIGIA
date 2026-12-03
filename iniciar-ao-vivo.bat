@echo off
setlocal
cd /d "%~dp0"
rem Entrada unica da candidata. Camera/URL permanece local e protegida.
set "SOURCE=%~1"
if "%SOURCE%"=="" set "SOURCE=0"
set "CALIB=%~2"
if "%CALIB%"=="" set "CALIB=celular-hotel"
python scripts\demo_candidate.py --mode camera --source "%SOURCE%" --calibration "%CALIB%"
