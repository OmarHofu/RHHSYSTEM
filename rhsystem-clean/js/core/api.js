// ═══════════════════════════════════════════════════════════
// RHSYSTEM - API.JS (Comunicación con Backend)
// ═══════════════════════════════════════════════════════════

const API = {
    baseURL: 'http://localhost:8000',
    
    /**
     * GET request - Obtener datos
     * @param {string} endpoint - Endpoint de la API (ej: '/empleados')
     * @returns {Promise<object>} - Respuesta del servidor
     */
    get: async function(endpoint) {
        try {
            console.log(`📡 GET ${this.baseURL}${endpoint}`);
            
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('✅ GET exitoso:', data);
            return data;
            
        } catch (error) {
            console.error('❌ API GET Error:', error);
            throw error;
        }
    },
    
    /**
     * POST request - Crear nuevo registro
     * @param {string} endpoint - Endpoint de la API
     * @param {object} data - Datos a enviar
     * @returns {Promise<object>} - Respuesta del servidor
     */
    post: async function(endpoint, data) {
        try {
            console.log(`📡 POST ${this.baseURL}${endpoint}`, data);
            
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('✅ POST exitoso:', result);
            return result;
            
        } catch (error) {
            console.error('❌ API POST Error:', error);
            throw error;
        }
    },
    
    /**
     * PUT request - Actualizar registro existente
     * @param {string} endpoint - Endpoint de la API
     * @param {object} data - Datos a actualizar
     * @returns {Promise<object>} - Respuesta del servidor
     */
    put: async function(endpoint, data) {
        try {
            console.log(`📡 PUT ${this.baseURL}${endpoint}`, data);
            
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('✅ PUT exitoso:', result);
            return result;
            
        } catch (error) {
            console.error('❌ API PUT Error:', error);
            throw error;
        }
    },
    
    /**
     * DELETE request - Eliminar registro
     * @param {string} endpoint - Endpoint de la API
     * @returns {Promise<object>} - Respuesta del servidor
     */
    delete: async function(endpoint) {
        try {
            console.log(`📡 DELETE ${this.baseURL}${endpoint}`);
            
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('✅ DELETE exitoso:', result);
            return result;
            
        } catch (error) {
            console.error('❌ API DELETE Error:', error);
            throw error;
        }
    },
    
    /**
     * Cargar archivo JSON directamente
     * @param {string} filename - Nombre del archivo JSON (ej: 'empleados.json')
     * @returns {Promise<object>} - Datos del archivo
     */
    loadJSON: async function(filename) {
        try {
            console.log(`📄 Cargando archivo: data/${filename}`);
            
            const response = await fetch(`data/${filename}`);
            
            if (!response.ok) {
                throw new Error(`No se pudo cargar ${filename}`);
            }
            
            const data = await response.json();
            console.log(`✅ Archivo ${filename} cargado:`, data);
            return data;
            
        } catch (error) {
            console.error(`❌ Error cargando ${filename}:`, error);
            throw error;
        }
    },
    
    /**
     * Guardar datos en archivo JSON (requiere servidor con permisos)
     * @param {string} filename - Nombre del archivo
     * @param {object} data - Datos a guardar
     */
    saveJSON: async function(filename, data) {
        try {
            console.log(`💾 Guardando en: data/${filename}`, data);
            
            // Esta funcionalidad requiere endpoint en el servidor Python
            const response = await fetch(`${this.baseURL}/save`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    filename: filename,
                    data: data
                })
            });
            
            if (!response.ok) {
                throw new Error('Error al guardar archivo');
            }
            
            console.log(`✅ Archivo ${filename} guardado`);
            return true;
            
        } catch (error) {
            console.error(`❌ Error guardando ${filename}:`, error);
            throw error;
        }
    }
};
