@echo off
echo ========================================
echo     RHSYSTEM - CERRANDO SERVIDOR
echo ========================================
echo.
echo Buscando proceso del servidor...
echo.

REM Buscar y matar procesos de Python que ejecutan server.py
tasklist /FI "IMAGENAME eq python.exe" | find /I "python.exe" >nul
if %errorlevel% equ 0 (
    echo Deteniendo servidor...
    taskkill /F /IM python.exe /T >nul 2>&1
    echo.
    echo Servidor detenido correctamente
) else (
    echo No se encontro ningun servidor activo
)

echo.
echo ========================================
pause
