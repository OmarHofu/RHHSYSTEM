const ConfiguracionModule = {
    data: { items: [], empleados: [] },
    
    render: function() {
        return `
            <div class="module-container">
                <div class="module-header">
                    <h1>⚙️ Configuracion</h1>
                    <button class="btn btn-primary" onclick="ConfiguracionModule.openModal()">➕ Nuevo</button>
                </div>
                <div id="configuracion-content"></div>
            </div>
        `;
    },
    
    init: async function() {
        await this.loadEmpleados();
        await this.loadData();
    },
    
    loadEmpleados: async function() {
        try {
            const response = await API.get('/api/empleados');
            this.data.empleados = response.data || [];
        } catch (error) {
            console.error('Error cargando empleados:', error);
            this.data.empleados = [];
        }
    },
    
    loadData: async function() {
        try {
            const response = await API.get('/api/settings');
            this.data.items = response.data || [];
            this.renderTable();
        } catch (error) {
            console.error('Error cargando configuracion:', error);
            this.data.items = [];
            this.renderTable();
        }
    },
    
    renderTable: function() {
        const container = document.getElementById('configuracion-content');
        if (this.data.items.length === 0) {
            container.innerHTML = '<div class="empty-state"><div class="empty-icon">⚙️</div><h3>No hay registros</h3></div>';
            return;
        }
        container.innerHTML = '<p>Registros: ' + this.data.items.length + '</p>';
    },
    
    openModal: function() {
        alert('Función en desarrollo');
    }
};

App.registerModule('settings', ConfiguracionModule);
