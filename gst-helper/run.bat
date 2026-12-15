@echo off
REM GST Helper - local launcher for Windows (cmd / PowerShell 5.1). No && chaining is used.
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 goto :nonode

if exist "client\dist\index.html" if exist "server\dist\index.js" goto :start

echo Building GST Helper (first run only, takes a few minutes)...
call node scripts\build.mjs
if errorlevel 1 goto :fail

:start
if "%PORT%"=="" set PORT=3001
set CLIENT_DIST=client\dist
echo.
echo Starting GST Helper on http://localhost:%PORT%  (set REDIS_URL to use Redis; otherwise in-memory store is used)
start "" "http://localhost:%PORT%"
call node server\dist\index.js
goto :end

:nonode
echo Node.js 20 or newer is required. Install it from https://nodejs.org and run this file again.
goto :end

:fail
echo Build failed - see the messages above.

:end
pause
endlocal
