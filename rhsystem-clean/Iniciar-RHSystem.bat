@echo off
echo ========================================
echo     RHSYSTEM - INICIANDO SERVIDOR
echo ========================================
echo.
echo Iniciando servidor local...
echo Abriendo navegador automaticamente...
echo.
echo Presiona Ctrl+C para detener el servidor
echo ========================================
echo.

REM Verificar si Python está instalado
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python no esta instalado
    echo.
    echo Por favor instala Python 3.x desde:
    echo https://www.python.org/downloads/
    echo.
    pause
    exit /b 1
)

REM Iniciar servidor
python server.py

pause
