@echo off
TITLE Push MiniPLM Full Project to GitHub
set PATH=C:\Program Files\nodejs;%PATH%
cd /d "%~dp0"
echo ======================================================
echo   Pushing Entire MiniPLM Project to GitHub Repository
echo   Repo: https://github.com/dinarohithkumar25-code/MINIPLM.git
echo ======================================================

where git >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [1/4] Initializing Git...
    git init
    echo [2/4] Staging all full-stack project files...
    git add .
    echo [3/4] Creating initial commit...
    git commit -m "Complete MiniPLM Full-Stack Web Application"
    echo [4/4] Setting main branch & pushing to GitHub...
    git branch -M main
    git remote remove origin 2>nul
    git remote add origin https://github.com/dinarohithkumar25-code/MINIPLM.git
    git push -u origin main
) else (
    echo Using Node.js Git engine to process repository files...
    node push-to-github.js
)

echo.
echo ======================================================
echo   Check your repository at:
echo   https://github.com/dinarohithkumar25-code/MINIPLM
echo ======================================================
pause
