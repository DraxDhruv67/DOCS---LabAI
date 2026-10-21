@echo off
title LabOS - Local Server & PostgreSQL Launcher
echo ========================================================
echo  LabOS - Automated Server & Database Startup
echo ========================================================
echo.

echo [1/3] Checking Docker engine...
docker info >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Docker Desktop is starting up in the background...
    start "" "C:\Users\Admin\AppData\Local\Programs\DockerDesktop\Docker Desktop.exe"
    echo Waiting for Docker engine to initialize...
    timeout /t 15 /nobreak >nul
)

echo [2/3] Ensuring PostgreSQL container is running on port 5432...
docker start labos-postgres >nul 2>&1

echo [3/3] Starting Next.js Dev Server...
echo ========================================================
echo LabOS is ready at: http://localhost:3000
echo ========================================================
echo.
npm run dev
pause
