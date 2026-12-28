@echo off
setlocal
cd /d "%~dp0"
set "HOST=127.0.0.1"
set "PORT=3141"
set "RUNTIME=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if not exist "%RUNTIME%" set "RUNTIME=node"
echo Open http://127.0.0.1:3141/ in your browser. Press Ctrl+C to stop.
"%RUNTIME%" lan.cjs
if errorlevel 1 pause
