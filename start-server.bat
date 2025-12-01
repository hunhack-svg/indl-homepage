@echo off
title INDL Homepage Server
echo ========================================
echo    INDL Homepage Server Launcher
echo ========================================
echo.

cd /d "%~dp0"

echo Checking Node.js installation...
node -v >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)

echo Node.js found.
echo.

if not exist "node_modules" (
    echo Installing dependencies...
    npm install
    echo.
)

echo Starting INDL Homepage Server...
echo.
echo Main Page: http://localhost:3000
echo Admin Page: http://localhost:3000/admin
echo.
echo Default Admin Login:
echo   Username: admin
echo   Password: indl2024!
echo.
echo Press Ctrl+C to stop the server.
echo ========================================

node server.js

pause
