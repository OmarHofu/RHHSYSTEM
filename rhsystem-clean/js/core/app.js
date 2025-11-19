// ═══════════════════════════════════════════════════════════
// RHSYSTEM - APP.JS (Sistema de Navegación SPA)
// ═══════════════════════════════════════════════════════════

const App = {
    currentModule: null,
    modules: {},
    container: null,
    
    /**
     * Inicializar la aplicación
     */
    init: function() {
        console.log('🚀 Inicializando RHSystem...');
        
        // Obtener contenedor principal
        this.container = document.getElementById('app-main');
        
        if (!this.container) {
            console.error('❌ No se encontró el contenedor #app-main');
            return;
        }
        
        // Configurar navegación
        this.setupNavigation();
        
        // Cargar módulo inicial (Dashboard)
        this.loadModule('dashboard');
        
        console.log('✅ RHSystem inicializado correctamente');
    },
    
    /**
     * Configurar event listeners para la navegación
     */
    setupNavigation: function() {
        const navItems = document.querySelectorAll('.nav-item');
        
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const moduleName = item.dataset.module;
                
                if (moduleName) {
                    this.loadModule(moduleName);
                }
            });
        });
    },
    
    /**
     * Cargar un módulo específico
     * @param {string} moduleName - Nombre del módulo a cargar
     */
    loadModule: function(moduleName) {
        console.log(`📦 Cargando módulo: ${moduleName}`);
        
        // Verificar si el módulo existe
        if (!this.modules[moduleName]) {
            console.error(`❌ Módulo "${moduleName}" no encontrado`);
            this.showError(`El módulo "${moduleName}" no está disponible`);
            return;
        }
        
        // Ocultar módulo actual si existe
        if (this.currentModule && this.modules[this.currentModule]) {
            if (this.modules[this.currentModule].destroy) {
                this.modules[this.currentModule].destroy();
            }
        }
        
        // Limpiar contenedor
        this.container.innerHTML = '';
        
        // Actualizar navegación activa
        this.updateActiveNav(moduleName);
        
        // Actualizar título de página
        this.updatePageTitle(moduleName);
        
        // Renderizar nuevo módulo
        const moduleHTML = this.modules[moduleName].render();
        this.container.innerHTML = moduleHTML;
        
        // Inicializar módulo
        if (this.modules[moduleName].init) {
            this.modules[moduleName].init();
        }
        
        // Actualizar módulo actual
        this.currentModule = moduleName;
        
        console.log(`✅ Módulo "${moduleName}" cargado correctamente`);
    },
    
    /**
     * Actualizar navegación activa en el sidebar
     * @param {string} moduleName - Nombre del módulo activo
     */
    updateActiveNav: function(moduleName) {
        // Remover clase active de todos los items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // Agregar clase active al item seleccionado
        const activeItem = document.querySelector(`[data-module="${moduleName}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
        }
    },
    
    /**
     * Actualizar título de la página en el header
     * @param {string} moduleName - Nombre del módulo
     */
    updatePageTitle: function(moduleName) {
        const titles = {
            'dashboard': 'Dashboard Principal',
            'employees': 'Gestión de Empleados',
            'attendance': 'Control de Asistencias',
            'absences': 'Gestión de Ausencias',
            'trainings': 'Capacitaciones',
            'evaluations': 'Evaluaciones de Desempeño',
            'loans': 'Préstamos',
            'equipment': 'Equipamiento',
            'timeclock': 'Reloj Checador',
            'settings': 'Configuración del Sistema'
        };
        
        const pageTitle = document.getElementById('page-title');
        if (pageTitle) {
            pageTitle.textContent = titles[moduleName] || 'RHSystem';
        }
    },
    
    /**
     * Registrar un módulo en la aplicación
     * @param {string} name - Nombre del módulo
     * @param {object} module - Objeto del módulo con métodos render() e init()
     */
    registerModule: function(name, module) {
        if (!module.render || typeof module.render !== 'function') {
            console.error(`❌ El módulo "${name}" debe tener un método render()`);
            return;
        }
        
        this.modules[name] = module;
        console.log(`✅ Módulo "${name}" registrado`);
    },
    
    /**
     * Mostrar mensaje de error
     * @param {string} message - Mensaje de error
     */
    showError: function(message) {
        this.container.innerHTML = `
            <div style="padding: 2rem; text-align: center;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">❌</div>
                <h2 style="color: var(--danger-color); margin-bottom: 1rem;">Error</h2>
                <p style="color: var(--text-secondary);">${message}</p>
            </div>
        `;
    },
    
    /**
     * Recargar módulo actual
     */
    reload: function() {
        if (this.currentModule) {
            this.loadModule(this.currentModule);
        }
    }
};

// ═══════════════════════════════════════════════════════════
// INICIALIZAR CUANDO EL DOM ESTÉ LISTO
// ═══════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
