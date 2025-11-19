const PrestamosModule = {
    data: { prestamos: [], empleados: [] },
    
    render: function() {
        return `
            <div class="module-container">
                <div class="module-header">
                    <h1>💰 Préstamos y Apoyos Económicos</h1>
                    <button class="btn btn-primary" onclick="PrestamosModule.openModal()">➕ Nuevo Préstamo</button>
                </div>
                <div id="prestamos-content"></div>
                
                <div id="modal-prestamo" class="modal">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h2>Nuevo Préstamo</h2>
                            <button class="btn-close" onclick="PrestamosModule.closeModal()">&times;</button>
                        </div>
                        <form id="form-prestamo" onsubmit="PrestamosModule.handleSubmit(event)">
                            <div class="form-group">
                                <label>Empleado *</label>
                                <select id="prestamo-empleado" class="form-control" required>
                                    <option value="">Seleccionar empleado</option>
                                </select>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label>Fecha *</label>
                                    <input type="date" id="prestamo-fecha" class="form-control" required>
                                </div>
                                <div class="form-group">
                                    <label>Monto *</label>
                                    <input type="number" id="prestamo-monto" class="form-control" min="0" step="0.01" required>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label>Tipo</label>
                                    <select id="prestamo-tipo" class="form-control">
                                        <option value="personal">Personal</option>
                                        <option value="emergencia">Emergencia</option>
                                        <option value="equipamiento">Equipamiento</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Plazo (semanas)</label>
                                    <input type="number" id="prestamo-plazo" class="form-control" min="1" value="10">
                                </div>
                            </div>
                            <div class="form-group">
                                <label>Observaciones</label>
                                <textarea id="prestamo-observaciones" class="form-control" rows="2"></textarea>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" onclick="PrestamosModule.closeModal()">Cancelar</button>
                                <button type="submit" class="btn btn-primary">💾 Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;
    },
    
    init: async function() {
        document.getElementById('prestamo-fecha').valueAsDate = new Date();
        await this.loadEmpleados();
        await this.loadData();
    },
    
    loadEmpleados: async function() {
        try {
            const response = await API.get('/api/empleados');
            this.data.empleados = response.data || [];
            this.renderEmpleadosSelect();
        } catch (error) {
            console.error('Error cargando empleados:', error);
            this.data.empleados = [];
        }
    },
    
    renderEmpleadosSelect: function() {
        const select = document.getElementById('prestamo-empleado');
        if (!select) return;
        
        select.innerHTML = '<option value="">Seleccionar empleado</option>';
        this.data.empleados.forEach(emp => {
            const option = document.createElement('option');
            option.value = emp.id;
            option.textContent = emp.nombreCompleto || `${emp.nombre} ${emp.apellidoPaterno}`;
            select.appendChild(option);
        });
    },
    
    loadData: async function() {
        try {
            const response = await API.get('/api/prestamos');
            this.data.prestamos = response.data || [];
            this.renderTable();
        } catch (error) {
            console.error('Error cargando préstamos:', error);
            this.data.prestamos = [];
            this.renderTable();
        }
    },
    
    renderTable: function() {
        const container = document.getElementById('prestamos-content');
        if (this.data.prestamos.length === 0) {
            container.innerHTML = '<div class="empty-state"><div class="empty-icon">💰</div><h3>No hay préstamos registrados</h3><p>Agrega el primer préstamo</p></div>';
            return;
        }
        
        const html = `
            <table class="table">
                <thead>
                    <tr>
                        <th>Empleado</th>
                        <th>Fecha</th>
                        <th>Monto</th>
                        <th>Saldo</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    ${this.data.prestamos.map(p => {
                        const emp = this.data.empleados.find(e => e.id == p.empleadoId);
                        const nombreEmp = emp ? (emp.nombreCompleto || `${emp.nombre} ${emp.apellidoPaterno}`) : (p.empleado || 'Desconocido');
                        const saldo = p.saldoPendiente || p.monto;
                        const progreso = ((p.monto - saldo) / p.monto * 100).toFixed(1);
                        
                        return `
                            <tr>
                                <td>${nombreEmp}</td>
                                <td>${Utils.formatDate(p.fecha)}</td>
                                <td>${Utils.formatCurrency(p.monto)}</td>
                                <td>
                                    ${Utils.formatCurrency(saldo)}
                                    <div class="progress-bar-small">
                                        <div class="progress-fill" style="width: ${progreso}%"></div>
                                    </div>
                                </td>
                                <td>
                                    ${saldo === 0 ? '<span class="badge badge-success">Liquidado</span>' : '<span class="badge badge-warning">Activo</span>'}
                                </td>
                                <td>
                                    <button class="btn btn-sm btn-danger" onclick="PrestamosModule.eliminar('${p.id}')">🗑️</button>
                                </td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;
        container.innerHTML = html;
    },
    
    openModal: function() {
        document.getElementById('modal-prestamo').classList.add('active');
    },
    
    closeModal: function() {
        document.getElementById('modal-prestamo').classList.remove('active');
        document.getElementById('form-prestamo').reset();
    },
    
    handleSubmit: async function(e) {
        e.preventDefault();
        
        const empleadoId = document.getElementById('prestamo-empleado').value;
        const empleado = this.data.empleados.find(e => e.id == empleadoId);
        
        const data = {
            empleadoId,
            empleado: empleado ? (empleado.nombreCompleto || `${empleado.nombre} ${empleado.apellidoPaterno}`) : '',
            fecha: document.getElementById('prestamo-fecha').value,
            monto: parseFloat(document.getElementById('prestamo-monto').value),
            tipo: document.getElementById('prestamo-tipo').value,
            plazo: parseInt(document.getElementById('prestamo-plazo').value),
            saldoPendiente: parseFloat(document.getElementById('prestamo-monto').value),
            estado: 'activo',
            observaciones: document.getElementById('prestamo-observaciones').value
        };
        
        try {
            await API.post('/api/prestamos', data);
            Utils.showNotification('Préstamo registrado', 'success');
            this.closeModal();
            await this.loadData();
        } catch (error) {
            console.error('Error guardando préstamo:', error);
            Utils.showNotification('Error al guardar', 'error');
        }
    },
    
    eliminar: async function(id) {
        if (!confirm('¿Eliminar este préstamo?')) return;
        try {
            await API.delete(`/api/prestamos/${id}`);
            Utils.showNotification('Préstamo eliminado', 'success');
            await this.loadData();
        } catch (error) {
            console.error('Error eliminando:', error);
            Utils.showNotification('Error al eliminar', 'error');
        }
    }
};

App.registerModule('loans', PrestamosModule);
