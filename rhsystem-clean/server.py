#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
RHSystem - Servidor Backend
Sistema de Gestión de Recursos Humanos
Versión: 1.0.0
"""

import http.server
import socketserver
import json
import os
import sys
import webbrowser
import threading
import time
from datetime import datetime
from urllib.parse import urlparse, parse_qs
import shutil

# Configuración
PORT = 8000
DATA_DIR = "data"
BACKUP_DIR = "backups"

# Asegurar que existan los directorios necesarios
os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(BACKUP_DIR, exist_ok=True)

# ============================================================================
# UTILIDADES
# ============================================================================

def log(message):
    """Imprimir mensaje con timestamp"""
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    print(f"[{timestamp}] {message}")

def read_json_file(filename):
    """Leer archivo JSON"""
    filepath = os.path.join(DATA_DIR, filename)
    try:
        if os.path.exists(filepath):
            with open(filepath, 'r', encoding='utf-8') as f:
                return json.load(f)
        else:
            # Si no existe, crear con estructura vacía
            default_data = {"data": [], "metadata": {"created": datetime.now().isoformat()}}
            write_json_file(filename, default_data)
            return default_data
    except Exception as e:
        log(f"❌ Error leyendo {filename}: {str(e)}")
        return {"data": [], "metadata": {"error": str(e)}}

def write_json_file(filename, data):
    """Escribir archivo JSON"""
    filepath = os.path.join(DATA_DIR, filename)
    try:
        # Backup antes de escribir
        if os.path.exists(filepath):
            backup_file = filepath + '.backup'
            shutil.copy2(filepath, backup_file)
        
        # Escribir datos
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        
        log(f"✅ Guardado: {filename}")
        return True
    except Exception as e:
        log(f"❌ Error escribiendo {filename}: {str(e)}")
        return False

def generate_id(prefix):
    """Generar ID único"""
    timestamp = int(time.time() * 1000)
    return f"{prefix}_{timestamp}"

def create_backup():
    """Crear respaldo de todos los datos"""
    try:
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        backup_folder = os.path.join(BACKUP_DIR, f"backup_{timestamp}")
        os.makedirs(backup_folder, exist_ok=True)
        
        # Copiar todos los archivos JSON
        for filename in os.listdir(DATA_DIR):
            if filename.endswith('.json'):
                src = os.path.join(DATA_DIR, filename)
                dst = os.path.join(backup_folder, filename)
                shutil.copy2(src, dst)
        
        log(f"📦 Backup creado: {backup_folder}")
        
        # Mantener solo los últimos 7 backups
        cleanup_old_backups()
        
        return True
    except Exception as e:
        log(f"❌ Error creando backup: {str(e)}")
        return False

def cleanup_old_backups(keep=7):
    """Eliminar backups antiguos, mantener solo los últimos N"""
    try:
        backups = sorted([d for d in os.listdir(BACKUP_DIR) if d.startswith('backup_')])
        if len(backups) > keep:
            for old_backup in backups[:-keep]:
                backup_path = os.path.join(BACKUP_DIR, old_backup)
                shutil.rmtree(backup_path)
                log(f"🗑️  Eliminado backup antiguo: {old_backup}")
    except Exception as e:
        log(f"⚠️  Error limpiando backups: {str(e)}")

# ============================================================================
# INICIALIZACIÓN DE DATOS
# ============================================================================

def initialize_data_files():
    """Crear archivos JSON iniciales si no existen"""
    
    files = {
        "empleados.json": {
            "data": [],
            "metadata": {
                "created": datetime.now().isoformat(),
                "version": "1.0"
            }
        },
        "asistencias.json": {
            "data": [],
            "metadata": {
                "created": datetime.now().isoformat(),
                "version": "1.0"
            }
        },
        "ausencias.json": {
            "data": [],
            "metadata": {
                "created": datetime.now().isoformat(),
                "version": "1.0"
            }
        },
        "capacitaciones.json": {
            "data": [],
            "metadata": {
                "created": datetime.now().isoformat(),
                "version": "1.0"
            }
        },
        "evaluaciones.json": {
            "data": [],
            "metadata": {
                "created": datetime.now().isoformat(),
                "version": "1.0"
            }
        },
        "prestamos.json": {
            "data": [],
            "metadata": {
                "created": datetime.now().isoformat(),
                "version": "1.0"
            }
        },
        "equipamiento.json": {
            "data": [],
            "metadata": {
                "created": datetime.now().isoformat(),
                "version": "1.0"
            }
        },
        "reloj.json": {
            "data": [],
            "metadata": {
                "created": datetime.now().isoformat(),
                "version": "1.0"
            }
        },
        "configuracion.json": {
            "empresa": {
                "nombre": "MMP Corporativo",
                "rfc": "",
                "direccion": "",
                "telefono": "",
                "email": ""
            },
            "tema": "mmp",
            "horarios": [],
            "festivos": [],
            "alertas": {
                "licencias": 30,
                "capacitaciones": 30,
                "evaluaciones": 30
            },
            "metadata": {
                "created": datetime.now().isoformat(),
                "version": "1.0"
            }
        }
    }
    
    for filename, default_data in files.items():
        filepath = os.path.join(DATA_DIR, filename)
        if not os.path.exists(filepath):
            write_json_file(filename, default_data)
            log(f"📝 Creado: {filename}")

# ============================================================================
# MANEJADOR DE PETICIONES HTTP
# ============================================================================

class RHSystemHandler(http.server.SimpleHTTPRequestHandler):
    """Manejador personalizado para el servidor"""
    
    def do_GET(self):
        """Manejar peticiones GET"""
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        # API - GET
        if path.startswith('/api/'):
            self.handle_api_get(path)
        # Archivos estáticos
        else:
            super().do_GET()
    
    def do_POST(self):
        """Manejar peticiones POST"""
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        if path.startswith('/api/'):
            self.handle_api_post(path)
        else:
            self.send_error(404)
    
    def do_PUT(self):
        """Manejar peticiones PUT"""
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        if path.startswith('/api/'):
            self.handle_api_put(path)
        else:
            self.send_error(404)
    
    def do_DELETE(self):
        """Manejar peticiones DELETE"""
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        if path.startswith('/api/'):
            self.handle_api_delete(path)
        else:
            self.send_error(404)
    
    def handle_api_get(self, path):
        """Manejar peticiones GET de la API"""
        try:
            # Rutas de API
            if path == '/api/empleados':
                data = read_json_file('empleados.json')
                self.send_json_response(data)
            
            elif path.startswith('/api/empleados/'):
                emp_id = path.split('/')[-1]
                data = read_json_file('empleados.json')
                empleado = next((e for e in data['data'] if e['id'] == emp_id), None)
                if empleado:
                    self.send_json_response({"success": True, "data": empleado})
                else:
                    self.send_json_response({"success": False, "error": "Empleado no encontrado"}, 404)
            
            elif path == '/api/asistencias':
                data = read_json_file('asistencias.json')
                self.send_json_response(data)
            
            elif path == '/api/ausencias':
                data = read_json_file('ausencias.json')
                self.send_json_response(data)
            
            elif path == '/api/capacitaciones':
                data = read_json_file('capacitaciones.json')
                self.send_json_response(data)
            
            elif path == '/api/evaluaciones':
                data = read_json_file('evaluaciones.json')
                self.send_json_response(data)
            
            elif path == '/api/prestamos':
                data = read_json_file('prestamos.json')
                self.send_json_response(data)
            
            elif path == '/api/equipamiento':
                data = read_json_file('equipamiento.json')
                self.send_json_response(data)
            
            elif path == '/api/reloj':
                data = read_json_file('reloj.json')
                self.send_json_response(data)
            
            elif path == '/api/configuracion':
                data = read_json_file('configuracion.json')
                self.send_json_response(data)
            
            elif path == '/api/backup':
                success = create_backup()
                self.send_json_response({"success": success})
            
            else:
                self.send_json_response({"success": False, "error": "Endpoint no encontrado"}, 404)
        
        except Exception as e:
            log(f"❌ Error en GET {path}: {str(e)}")
            self.send_json_response({"success": False, "error": str(e)}, 500)
    
    def handle_api_post(self, path):
        """Manejar peticiones POST de la API"""
        try:
            # Leer datos del body
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            body = json.loads(post_data.decode('utf-8'))
            
            # Rutas de API
            if path == '/api/empleados':
                data = read_json_file('empleados.json')
                nuevo_empleado = body
                nuevo_empleado['id'] = generate_id('emp')
                nuevo_empleado['created'] = datetime.now().isoformat()
                data['data'].append(nuevo_empleado)
                write_json_file('empleados.json', data)
                self.send_json_response({"success": True, "data": nuevo_empleado})
            
            elif path == '/api/asistencias':
                data = read_json_file('asistencias.json')
                nueva_asistencia = body
                nueva_asistencia['id'] = generate_id('asist')
                nueva_asistencia['created'] = datetime.now().isoformat()
                data['data'].append(nueva_asistencia)
                write_json_file('asistencias.json', data)
                self.send_json_response({"success": True, "data": nueva_asistencia})
            
            elif path == '/api/ausencias':
                data = read_json_file('ausencias.json')
                nueva_ausencia = body
                nueva_ausencia['id'] = generate_id('aus')
                nueva_ausencia['created'] = datetime.now().isoformat()
                data['data'].append(nueva_ausencia)
                write_json_file('ausencias.json', data)
                self.send_json_response({"success": True, "data": nueva_ausencia})
            
            elif path == '/api/capacitaciones':
                data = read_json_file('capacitaciones.json')
                nueva_capacitacion = body
                nueva_capacitacion['id'] = generate_id('cap')
                nueva_capacitacion['created'] = datetime.now().isoformat()
                data['data'].append(nueva_capacitacion)
                write_json_file('capacitaciones.json', data)
                self.send_json_response({"success": True, "data": nueva_capacitacion})
            
            elif path == '/api/evaluaciones':
                data = read_json_file('evaluaciones.json')
                nueva_evaluacion = body
                nueva_evaluacion['id'] = generate_id('eval')
                nueva_evaluacion['created'] = datetime.now().isoformat()
                data['data'].append(nueva_evaluacion)
                write_json_file('evaluaciones.json', data)
                self.send_json_response({"success": True, "data": nueva_evaluacion})
            
            elif path == '/api/prestamos':
                data = read_json_file('prestamos.json')
                nuevo_prestamo = body
                nuevo_prestamo['id'] = generate_id('prest')
                nuevo_prestamo['created'] = datetime.now().isoformat()
                data['data'].append(nuevo_prestamo)
                write_json_file('prestamos.json', data)
                self.send_json_response({"success": True, "data": nuevo_prestamo})
            
            elif path == '/api/equipamiento':
                data = read_json_file('equipamiento.json')
                nuevo_equipo = body
                nuevo_equipo['id'] = generate_id('equip')
                nuevo_equipo['created'] = datetime.now().isoformat()
                data['data'].append(nuevo_equipo)
                write_json_file('equipamiento.json', data)
                self.send_json_response({"success": True, "data": nuevo_equipo})
            
            elif path == '/api/reloj':
                data = read_json_file('reloj.json')
                nuevo_registro = body
                nuevo_registro['id'] = generate_id('reloj')
                nuevo_registro['created'] = datetime.now().isoformat()
                data['data'].append(nuevo_registro)
                write_json_file('reloj.json', data)
                self.send_json_response({"success": True, "data": nuevo_registro})
            
            else:
                self.send_json_response({"success": False, "error": "Endpoint no encontrado"}, 404)
        
        except Exception as e:
            log(f"❌ Error en POST {path}: {str(e)}")
            self.send_json_response({"success": False, "error": str(e)}, 500)
    
    def handle_api_put(self, path):
        """Manejar peticiones PUT de la API"""
        try:
            # Leer datos del body
            content_length = int(self.headers['Content-Length'])
            put_data = self.rfile.read(content_length)
            body = json.loads(put_data.decode('utf-8'))
            
            # Rutas de API
            if path.startswith('/api/empleados/'):
                emp_id = path.split('/')[-1]
                data = read_json_file('empleados.json')
                for i, emp in enumerate(data['data']):
                    if emp['id'] == emp_id:
                        data['data'][i] = {**emp, **body, 'updated': datetime.now().isoformat()}
                        write_json_file('empleados.json', data)
                        self.send_json_response({"success": True, "data": data['data'][i]})
                        return
                self.send_json_response({"success": False, "error": "Empleado no encontrado"}, 404)
            
            elif path.startswith('/api/asistencias/'):
                asist_id = path.split('/')[-1]
                data = read_json_file('asistencias.json')
                for i, asist in enumerate(data['data']):
                    if asist['id'] == asist_id:
                        data['data'][i] = {**asist, **body, 'updated': datetime.now().isoformat()}
                        write_json_file('asistencias.json', data)
                        self.send_json_response({"success": True, "data": data['data'][i]})
                        return
                self.send_json_response({"success": False, "error": "Asistencia no encontrada"}, 404)
            
            elif path.startswith('/api/ausencias/'):
                aus_id = path.split('/')[-1]
                data = read_json_file('ausencias.json')
                for i, aus in enumerate(data['data']):
                    if aus['id'] == aus_id:
                        data['data'][i] = {**aus, **body, 'updated': datetime.now().isoformat()}
                        write_json_file('ausencias.json', data)
                        self.send_json_response({"success": True, "data": data['data'][i]})
                        return
                self.send_json_response({"success": False, "error": "Ausencia no encontrada"}, 404)
            
            elif path == '/api/configuracion':
                data = read_json_file('configuracion.json')
                data = {**data, **body, 'updated': datetime.now().isoformat()}
                write_json_file('configuracion.json', data)
                self.send_json_response({"success": True, "data": data})
            
            else:
                self.send_json_response({"success": False, "error": "Endpoint no encontrado"}, 404)
        
        except Exception as e:
            log(f"❌ Error en PUT {path}: {str(e)}")
            self.send_json_response({"success": False, "error": str(e)}, 500)
    
    def handle_api_delete(self, path):
        """Manejar peticiones DELETE de la API"""
        try:
            # Rutas de API
            if path.startswith('/api/empleados/'):
                emp_id = path.split('/')[-1]
                data = read_json_file('empleados.json')
                data['data'] = [e for e in data['data'] if e['id'] != emp_id]
                write_json_file('empleados.json', data)
                self.send_json_response({"success": True})
            
            elif path.startswith('/api/asistencias/'):
                asist_id = path.split('/')[-1]
                data = read_json_file('asistencias.json')
                data['data'] = [a for a in data['data'] if a['id'] != asist_id]
                write_json_file('asistencias.json', data)
                self.send_json_response({"success": True})
            
            elif path.startswith('/api/ausencias/'):
                aus_id = path.split('/')[-1]
                data = read_json_file('ausencias.json')
                data['data'] = [a for a in data['data'] if a['id'] != aus_id]
                write_json_file('ausencias.json', data)
                self.send_json_response({"success": True})
            
            elif path.startswith('/api/capacitaciones/'):
                cap_id = path.split('/')[-1]
                data = read_json_file('capacitaciones.json')
                data['data'] = [c for c in data['data'] if c['id'] != cap_id]
                write_json_file('capacitaciones.json', data)
                self.send_json_response({"success": True})
            
            elif path.startswith('/api/evaluaciones/'):
                eval_id = path.split('/')[-1]
                data = read_json_file('evaluaciones.json')
                data['data'] = [e for e in data['data'] if e['id'] != eval_id]
                write_json_file('evaluaciones.json', data)
                self.send_json_response({"success": True})
            
            elif path.startswith('/api/prestamos/'):
                prest_id = path.split('/')[-1]
                data = read_json_file('prestamos.json')
                data['data'] = [p for p in data['data'] if p['id'] != prest_id]
                write_json_file('prestamos.json', data)
                self.send_json_response({"success": True})
            
            elif path.startswith('/api/equipamiento/'):
                equip_id = path.split('/')[-1]
                data = read_json_file('equipamiento.json')
                data['data'] = [e for e in data['data'] if e['id'] != equip_id]
                write_json_file('equipamiento.json', data)
                self.send_json_response({"success": True})
            
            else:
                self.send_json_response({"success": False, "error": "Endpoint no encontrado"}, 404)
        
        except Exception as e:
            log(f"❌ Error en DELETE {path}: {str(e)}")
            self.send_json_response({"success": False, "error": str(e)}, 500)
    
    def send_json_response(self, data, status=200):
        """Enviar respuesta JSON"""
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
        self.wfile.write(json.dumps(data, ensure_ascii=False).encode('utf-8'))
    
    def do_OPTIONS(self):
        """Manejar peticiones OPTIONS (CORS)"""
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
    
    def log_message(self, format, *args):
        """Sobrescribir log de mensajes"""
        log(f"{self.address_string()} - {format % args}")

# ============================================================================
# FUNCIONES PRINCIPALES
# ============================================================================

def open_browser():
    """Abrir navegador después de un pequeño delay"""
    time.sleep(1.5)
    url = f"http://localhost:{PORT}"
    log(f"🌐 Abriendo navegador: {url}")
    webbrowser.open(url)

def start_server():
    """Iniciar el servidor"""
    try:
        # Inicializar archivos de datos
        initialize_data_files()
        
        # Crear backup inicial
        create_backup()
        
        # Configurar servidor
        Handler = RHSystemHandler
        with socketserver.TCPServer(("", PORT), Handler) as httpd:
            log("=" * 60)
            log("🚀 RHSYSTEM - SERVIDOR INICIADO")
            log("=" * 60)
            log(f"📡 Puerto: {PORT}")
            log(f"🌐 URL: http://localhost:{PORT}")
            log(f"📁 Datos: ./{DATA_DIR}/")
            log(f"💾 Backups: ./{BACKUP_DIR}/")
            log("=" * 60)
            log("⌨️  Presiona Ctrl+C para detener el servidor")
            log("=" * 60)
            
            # Abrir navegador en otro thread
            browser_thread = threading.Thread(target=open_browser)
            browser_thread.daemon = True
            browser_thread.start()
            
            # Iniciar servidor
            httpd.serve_forever()
    
    except KeyboardInterrupt:
        log("\n⏹️  Deteniendo servidor...")
        create_backup()  # Backup al cerrar
        log("✅ Servidor detenido correctamente")
        sys.exit(0)
    
    except OSError as e:
        if "Address already in use" in str(e):
            log(f"❌ ERROR: El puerto {PORT} ya está en uso")
            log("💡 Solución: Cierra otras instancias del servidor o usa otro puerto")
        else:
            log(f"❌ ERROR: {str(e)}")
        sys.exit(1)
    
    except Exception as e:
        log(f"❌ ERROR INESPERADO: {str(e)}")
        sys.exit(1)

# ============================================================================
# PUNTO DE ENTRADA
# ============================================================================

if __name__ == "__main__":
    start_server()
