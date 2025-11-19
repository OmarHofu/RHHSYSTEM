// ═══════════════════════════════════════════════════════════
// RHSYSTEM - UTILS.JS (Funciones Auxiliares)
// ═══════════════════════════════════════════════════════════

const Utils = {
    
    /**
     * Formatear fecha a formato local (dd/mm/yyyy)
     * @param {string|Date} date - Fecha a formatear
     * @returns {string} - Fecha formateada
     */
    formatDate: function(date) {
        if (!date) return '';
        
        const d = new Date(date);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        
        return `${day}/${month}/${year}`;
    },
    
    /**
     * Formatear fecha con hora (dd/mm/yyyy HH:mm)
     * @param {string|Date} date - Fecha a formatear
     * @returns {string} - Fecha y hora formateadas
     */
    formatDateTime: function(date) {
        if (!date) return '';
        
        const d = new Date(date);
        const dateStr = this.formatDate(d);
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        
        return `${dateStr} ${hours}:${minutes}`;
    },
    
    /**
     * Formatear moneda (MXN)
     * @param {number} amount - Cantidad a formatear
     * @returns {string} - Cantidad formateada como moneda
     */
    formatCurrency: function(amount) {
        if (typeof amount !== 'number') {
            amount = parseFloat(amount) || 0;
        }
        
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(amount);
    },
    
    /**
     * Formatear número con separadores de miles
     * @param {number} num - Número a formatear
     * @returns {string} - Número formateado
     */
    formatNumber: function(num) {
        if (typeof num !== 'number') {
            num = parseFloat(num) || 0;
        }
        
        return new Intl.NumberFormat('es-MX').format(num);
    },
    
    /**
     * Validar email
     * @param {string} email - Email a validar
     * @returns {boolean} - true si es válido
     */
    validateEmail: function(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    },
    
    /**
     * Validar RFC (México)
     * @param {string} rfc - RFC a validar
     * @returns {boolean} - true si es válido
     */
    validateRFC: function(rfc) {
        // RFC: 12-13 caracteres alfanuméricos
        const regex = /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{2,3}$/;
        return regex.test(rfc.toUpperCase());
    },
    
    /**
     * Validar CURP (México)
     * @param {string} curp - CURP a validar
     * @returns {boolean} - true si es válido
     */
    validateCURP: function(curp) {
        // CURP: 18 caracteres
        const regex = /^[A-Z]{4}\d{6}[HM][A-Z]{5}[0-9A-Z]\d$/;
        return regex.test(curp.toUpperCase());
    },
    
    /**
     * Validar teléfono (México - 10 dígitos)
     * @param {string} phone - Teléfono a validar
     * @returns {boolean} - true si es válido
     */
    validatePhone: function(phone) {
        // Quitar espacios, guiones y paréntesis
        const cleaned = phone.replace(/[\s\-\(\)]/g, '');
        return /^\d{10}$/.test(cleaned);
    },
    
    /**
     * Mostrar notificación temporal
     * @param {string} message - Mensaje a mostrar
     * @param {string} type - Tipo: 'success', 'error', 'warning', 'info'
     * @param {number} duration - Duración en ms (default: 3000)
     */
    showNotification: function(message, type = 'success', duration = 3000) {
        // Crear elemento de notificación
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: white;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 9999;
            display: flex;
            align-items: center;
            gap: 0.8rem;
            min-width: 300px;
            animation: slideIn 0.3s ease-out;
        `;
        
        // Iconos según tipo
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        
        // Colores según tipo
        const colors = {
            success: 'var(--success-color)',
            error: 'var(--danger-color)',
            warning: 'var(--warning-color)',
            info: 'var(--info-color)'
        };
        
        notification.innerHTML = `
            <span style="font-size: 1.5rem;">${icons[type] || icons.info}</span>
            <span style="color: ${colors[type]}; font-weight: 500;">${message}</span>
        `;
        
        // Agregar al DOM
        document.body.appendChild(notification);
        
        // Remover después de la duración especificada
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, duration);
    },
    
    /**
     * Confirmar acción (modal simple)
     * @param {string} message - Mensaje de confirmación
     * @returns {Promise<boolean>} - true si confirma, false si cancela
     */
    confirm: async function(message) {
        return new Promise((resolve) => {
            const result = window.confirm(message);
            resolve(result);
        });
    },
    
    /**
     * Debounce - Retrasar ejecución de función
     * @param {Function} func - Función a ejecutar
     * @param {number} wait - Tiempo de espera en ms
     * @returns {Function} - Función con debounce
     */
    debounce: function(func, wait = 300) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    /**
     * Generar ID único
     * @returns {string} - ID único
     */
    generateId: function() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },
    
    /**
     * Capitalizar primera letra de cada palabra
     * @param {string} str - Texto a capitalizar
     * @returns {string} - Texto capitalizado
     */
    capitalize: function(str) {
        if (!str) return '';
        return str.toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
    },
    
    /**
     * Calcular edad a partir de fecha de nacimiento
     * @param {string|Date} birthDate - Fecha de nacimiento
     * @returns {number} - Edad en años
     */
    calculateAge: function(birthDate) {
        const today = new Date();
        const birth = new Date(birthDate);
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        
        return age;
    },
    
    /**
     * Ordenar array de objetos por propiedad
     * @param {Array} array - Array a ordenar
     * @param {string} property - Propiedad por la cual ordenar
     * @param {string} order - 'asc' o 'desc'
     * @returns {Array} - Array ordenado
     */
    sortBy: function(array, property, order = 'asc') {
        return array.sort((a, b) => {
            let valueA = a[property];
            let valueB = b[property];
            
            // Convertir a minúsculas si son strings
            if (typeof valueA === 'string') valueA = valueA.toLowerCase();
            if (typeof valueB === 'string') valueB = valueB.toLowerCase();
            
            if (order === 'asc') {
                return valueA > valueB ? 1 : valueA < valueB ? -1 : 0;
            } else {
                return valueA < valueB ? 1 : valueA > valueB ? -1 : 0;
            }
        });
    },
    
    /**
     * Filtrar array de objetos por búsqueda en múltiples propiedades
     * @param {Array} array - Array a filtrar
     * @param {string} searchTerm - Término de búsqueda
     * @param {Array} properties - Propiedades donde buscar
     * @returns {Array} - Array filtrado
     */
    search: function(array, searchTerm, properties) {
        if (!searchTerm) return array;
        
        const term = searchTerm.toLowerCase();
        
        return array.filter(item => {
            return properties.some(prop => {
                const value = item[prop];
                if (!value) return false;
                return value.toString().toLowerCase().includes(term);
            });
        });
    },
    
    /**
     * Exportar datos a CSV
     * @param {Array} data - Datos a exportar
     * @param {string} filename - Nombre del archivo
     */
    exportToCSV: function(data, filename = 'export.csv') {
        if (!data || !data.length) return;
        
        // Obtener headers
        const headers = Object.keys(data[0]);
        
        // Crear CSV
        let csv = headers.join(',') + '\n';
        
        data.forEach(row => {
            const values = headers.map(header => {
                const value = row[header];
                // Escapar comillas y comas
                return typeof value === 'string' 
                    ? `"${value.replace(/"/g, '""')}"` 
                    : value;
            });
            csv += values.join(',') + '\n';
        });
        
        // Descargar archivo
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.click();
    }
};

// Agregar animaciones CSS si no existen
if (!document.getElementById('utils-animations')) {
    const style = document.createElement('style');
    style.id = 'utils-animations';
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}
