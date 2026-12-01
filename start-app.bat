@echo off
echo ========================================
echo SAESTU - Starting Application
echo ========================================
echo.

echo Checking Python installation...
python --version
if errorlevel 1 (
    echo ERROR: Python not found. Please install Python 3.8+
    pause
    exit /b 1
)

echo.
echo Checking Node.js installation...
node --version
if errorlevel 1 (
    echo ERROR: Node.js not found. Please install Node.js 18+
    pause
    exit /b 1
)

echo.
echo ========================================
echo Starting Flask Backend Server...
echo ========================================
start cmd /k "python app.py"

timeout /t 3 /nobreak >nul

echo.
echo ========================================
echo Starting React Frontend Dev Server...
echo ========================================
start cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo Application Started!
echo ========================================
echo.
echo Backend:  http://127.0.0.1:5000
echo Frontend: http://localhost:3000
echo.
echo Press any key to close this window...
echo (Servers will continue running in separate windows)
pause >nul
