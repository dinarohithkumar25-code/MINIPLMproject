@echo off
TITLE MiniPLM Frontend Server
set PATH=C:\Program Files\nodejs;%PATH%
cd /d "%~dp0frontend"
echo ======================================================
echo   Starting MiniPLM Frontend Web App (Port 3000)
echo ======================================================
npm run dev
pause
