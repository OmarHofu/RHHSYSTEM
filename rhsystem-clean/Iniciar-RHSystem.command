#!/bin/bash
echo "========================================"
echo "    RHSYSTEM - INICIANDO SERVIDOR"
echo "========================================"
echo ""
echo "Iniciando servidor local..."
echo "Abriendo navegador automaticamente..."
echo ""
echo "Presiona Ctrl+C para detener el servidor"
echo "========================================"
echo ""

# Verificar si Python está instalado
if ! command -v python3 &> /dev/null
then
    echo "ERROR: Python no esta instalado"
    echo ""
    echo "Por favor instala Python 3.x desde:"
    echo "https://www.python.org/downloads/"
    echo ""
    read -p "Presiona Enter para continuar..."
    exit 1
fi

# Iniciar servidor
python3 server.py

read -p "Presiona Enter para cerrar..."
