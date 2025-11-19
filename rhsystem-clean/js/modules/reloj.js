const RelojModule = {
    data: { items: [], empleados: [] },
    
    render: function() {
        return `
            <div class="module-container">
                <div class="module-header">
                    <h1>🕐 Reloj</h1>
                    <button class="btn btn-primary" onclick="RelojModule.openModal()">➕ Nuevo</button>
                </div>
                <div id="reloj-content"></div>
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
            const response = await API.get('/api/timeclock');
            this.data.items = response.data || [];
            this.renderTable();
        } catch (error) {
            console.error('Error cargando reloj:', error);
            this.data.items = [];
            this.renderTable();
        }
    },
    
    renderTable: function() {
        const container = document.getElementById('reloj-content');
        if (this.data.items.length === 0) {
            container.innerHTML = '<div class="empty-state"><div class="empty-icon">🕐</div><h3>No hay registros</h3></div>';
            return;
        }
        container.innerHTML = '<p>Registros: ' + this.data.items.length + '</p>';
    },
    
    openModal: function() {
        alert('Función en desarrollo');
    }
};

App.registerModule('timeclock', RelojModule);
