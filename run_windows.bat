@echo off
cd /d "%~dp0"
set "PYTHONCMD=python"
where py >nul 2>nul
if not errorlevel 1 set "PYTHONCMD=py -3"
%PYTHONCMD% -c "import pypdf" 2>nul
if errorlevel 1 (
 echo Installing PDF support. Text search also works without PDF support.
 %PYTHONCMD% -m pip install -r requirements.txt
)
%PYTHONCMD% server.py --open
pause
