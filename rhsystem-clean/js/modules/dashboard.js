const DashboardModule = {
    data: { empleados: [], prestamos: [], capacitaciones: [], equipamiento: [] },
    
    render: function() {
        return `
            <div class="module-container">
                <h1>📊 Dashboard Principal</h1>
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-label">Total Empleados</div>
                        <div class="stat-value" id="stat-empleados">0</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">Préstamos Activos</div>
                        <div class="stat-value" id="stat-prestamos">0</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">Capacitaciones</div>
                        <div class="stat-value" id="stat-capacitaciones">0</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">Equipamiento</div>
                        <div class="stat-value" id="stat-equipamiento">0</div>
                    </div>
                </div>
            </div>
        `;
    },
    
    init: async function() {
        await this.loadStats();
    },
    
    loadStats: async function() {
        try {
            const [emp, pres, cap, equip] = await Promise.all([
                API.get('/api/empleados'),
                API.get('/api/prestamos'),
                API.get('/api/capacitaciones'),
                API.get('/api/equipamiento')
            ]);
            
            document.getElementById('stat-empleados').textContent = (emp.data || []).length;
            document.getElementById('stat-prestamos').textContent = (pres.data || []).filter(p => p.estado === 'activo').length;
            document.getElementById('stat-capacitaciones').textContent = (cap.data || []).length;
            document.getElementById('stat-equipamiento').textContent = (equip.data || []).length;
        } catch (error) {
            console.error('Error cargando estadísticas:', error);
        }
    }
};

App.registerModule('dashboard', DashboardModule);
