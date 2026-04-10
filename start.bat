@echo off
echo =============================================
echo   NSG Surveillance System - Starting Up
echo =============================================

echo [1/2] Starting Backend (port 5000)...
start "NSG Backend" cmd /k "cd /d %~dp0backend && node server.js"

timeout /t 3 /nobreak >nul

echo [2/2] Starting Frontend (port 3000)...
start "NSG Frontend" cmd /k "cd /d %~dp0 && npm run dev"

echo.
echo Both servers started in separate windows.
echo  Backend:  http://localhost:5000
echo  Frontend: http://localhost:3000
echo.
pause
