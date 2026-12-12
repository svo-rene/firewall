@echo off
rem Firewall starten: lokalen Server im Spielordner starten und das Spiel im Browser oeffnen.
rem (Als Datei geoeffnet - file:// - darf der Browser Python nicht laden.)
cd /d "%~dp0"
set PYEXE=
py -3 -V >nul 2>nul && set PYEXE=py -3
if not defined PYEXE python -V >nul 2>nul && set PYEXE=python
if not defined PYEXE (
  echo Python wurde nicht gefunden. Bitte Python von https://www.python.org installieren.
  pause
  exit /b 1
)
start "Firewall Server" /min %PYEXE% serve.py 8020
timeout /t 2 /nobreak >nul
start "" http://localhost:8020
