@echo off
TITLE MiniPLM Backend Server
set PATH=C:\Program Files\nodejs;%PATH%
cd /d "%~dp0backend"
echo ======================================================
echo   Starting MiniPLM Backend API Server (Port 5000)
echo ======================================================
node src/server.js
pause
