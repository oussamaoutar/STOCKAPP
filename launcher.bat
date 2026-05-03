@echo off
title StockApp - Stock Management
color 0B

echo.
echo  ============================================
echo          StockApp - Stock Management
echo  ============================================
echo.
echo   Starting servers, please wait...
echo.

cd /d "%~dp0"

:: Check if node is available
where node >nul 2>nul
if %errorlevel% neq 0 (
    color 0C
    echo   [ERROR] Node.js is not installed!
    echo   Please install Node.js from https://nodejs.org
    echo.
    pause
    exit /b 1
)

:: Check if node_modules exist
if not exist "node_modules" (
    echo   Installing root dependencies...
    npm install >nul 2>nul
)
if not exist "backend\node_modules" (
    echo   Installing backend dependencies...
    cd backend && npm install >nul 2>nul && cd ..
)
if not exist "frontend\node_modules" (
    echo   Installing frontend dependencies...
    cd frontend && npm install >nul 2>nul && cd ..
)

echo   [OK] Dependencies ready
echo.
echo   Starting backend + frontend...
echo.

:: Start npm run dev in background
start /min "" cmd /c "cd /d "%~dp0" && npm run dev"

:: ---- Wait for BACKEND (port 5000) ----
echo   Waiting for backend server (port 5000)...
set /a retries=0
:waitbackend
if %retries% geq 40 (
    echo   [WARNING] Backend timeout. Continuing...
    goto waitfrontend_start
)
timeout /t 1 /nobreak >nul
powershell -Command "try { $r = Invoke-WebRequest -Uri 'http://localhost:5000/api/auth' -TimeoutSec 2 -UseBasicParsing -ErrorAction Stop; exit 0 } catch { if ($_.Exception.Response) { exit 0 } else { exit 1 } }" >nul 2>nul
if %errorlevel% equ 0 (
    echo   [OK] Backend is running!
    goto waitfrontend_start
)
set /a retries+=1
echo   ... waiting for backend (%retries%/40)
goto waitbackend

:: ---- Wait for FRONTEND (port 5173) ----
:waitfrontend_start
echo.
echo   Waiting for frontend server (port 5173)...
set /a retries=0
:waitfrontend
if %retries% geq 40 (
    echo   [WARNING] Frontend timeout. Opening anyway...
    goto openapp
)
timeout /t 1 /nobreak >nul
powershell -Command "try { $r = Invoke-WebRequest -Uri 'http://localhost:5173' -TimeoutSec 2 -UseBasicParsing; exit 0 } catch { exit 1 }" >nul 2>nul
if %errorlevel% equ 0 goto frontendready
set /a retries+=1
echo   ... waiting for frontend (%retries%/40)
goto waitfrontend

:frontendready
echo   [OK] Frontend is running!

:openapp
echo.
echo   ============================================
echo     Both servers are ready!
echo   ============================================
echo.
echo   Opening StockApp in your browser...
start "" "http://localhost:5173"

echo.
echo  ============================================
echo   StockApp is running!
echo.
echo   To STOP the app, close this window
echo   and the minimized server window.
echo  ============================================
echo.

:: Keep this window alive so servers keep running
:: When user closes this, we also try to kill the server window
pause >nul
taskkill /f /fi "WINDOWTITLE eq npm*" >nul 2>nul
