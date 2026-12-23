@echo off
cd /d "%~dp0"
if not exist "node_modules\.bin\next.cmd" (
  call npm.cmd ci --no-audit --no-fund
  if errorlevel 1 goto failed
)
call npm.cmd run dev -- --hostname 127.0.0.1
if not errorlevel 1 exit /b 0
:failed
pause
exit /b 1
