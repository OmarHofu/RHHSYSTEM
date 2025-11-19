const EmpleadosModule = {
    data: { empleados: [], currentEmpleado: null },
    
    render: function() {
        return `
            <div class="module-container">
                <div class="module-header">
                    <h1>👥 Gestión de Empleados</h1>
                    <button class="btn btn-primary" onclick="EmpleadosModule.openModal()">➕ Nuevo Empleado</button>
                </div>
                <div id="empleados-content"></div>
                
                <div id="modal-empleado" class="modal">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h2>Nuevo Empleado</h2>
                            <button class="btn-close" onclick="EmpleadosModule.closeModal()">&times;</button>
                        </div>
                        <form id="form-empleado" onsubmit="EmpleadosModule.handleSubmit(event)">
                            <div class="form-row">
                                <div class="form-group">
                                    <label>Número de Empleado *</label>
                                    <input type="text" id="emp-numero" class="form-control" required>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label>Nombre *</label>
                                    <input type="text" id="emp-nombre" class="form-control" required>
                                </div>
                                <div class="form-group">
                                    <label>Apellido Paterno *</label>
                                    <input type="text" id="emp-apellidop" class="form-control" required>
                                </div>
                                <div class="form-group">
                                    <label>Apellido Materno</label>
                                    <input type="text" id="emp-apellidom" class="form-control">
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label>Puesto *</label>
                                    <input type="text" id="emp-puesto" class="form-control" required>
                                </div>
                                <div class="form-group">
                                    <label>Departamento *</label>
                                    <input type="text" id="emp-departamento" class="form-control" required>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label>Fecha de Ingreso *</label>
                                    <input type="date" id="emp-fecha-ingreso" class="form-control" required>
                                </div>
                                <div class="form-group">
                                    <label>Salario</label>
                                    <input type="number" id="emp-salario" class="form-control" step="0.01">
                                </div>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" onclick="EmpleadosModule.closeModal()">Cancelar</button>
                                <button type="submit" class="btn btn-primary">💾 Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;
    },
    
    init: async function() {
        await this.loadData();
    },
    
    loadData: async function() {
        try {
            const response = await API.get('/api/empleados');
            this.data.empleados = response.data || [];
            this.renderTable();
        } catch (error) {
            console.error('Error cargando empleados:', error);
            this.data.empleados = [];
            this.renderTable();
        }
    },
    
    renderTable: function() {
        const container = document.getElementById('empleados-content');
        if (this.data.empleados.length === 0) {
            container.innerHTML = '<div class="empty-state"><div class="empty-icon">👥</div><h3>No hay empleados</h3></div>';
            return;
        }
        
        const html = `
            <table class="table">
                <thead>
                    <tr>
                        <th>Número</th>
                        <th>Nombre</th>
                        <th>Puesto</th>
                        <th>Departamento</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    ${this.data.empleados.map(emp => `
                        <tr>
                            <td>${emp.numeroEmpleado || emp.id}</td>
                            <td>${emp.nombreCompleto || emp.nombre + ' ' + emp.apellidoPaterno}</td>
                            <td>${emp.puesto || '-'}</td>
                            <td>${emp.departamento || '-'}</td>
                            <td>
                                <button class="btn btn-sm btn-danger" onclick="EmpleadosModule.eliminar('${emp.id}')">🗑️</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        container.innerHTML = html;
    },
    
    openModal: function() {
        document.getElementById('modal-empleado').classList.add('active');
    },
    
    closeModal: function() {
        document.getElementById('modal-empleado').classList.remove('active');
        document.getElementById('form-empleado').reset();
    },
    
    handleSubmit: async function(e) {
        e.preventDefault();
        const data = {
            numeroEmpleado: document.getElementById('emp-numero').value,
            nombre: document.getElementById('emp-nombre').value,
            apellidoPaterno: document.getElementById('emp-apellidop').value,
            apellidoMaterno: document.getElementById('emp-apellidom').value || '',
            nombreCompleto: document.getElementById('emp-nombre').value + ' ' + document.getElementById('emp-apellidop').value + ' ' + (document.getElementById('emp-apellidom').value || ''),
            puesto: document.getElementById('emp-puesto').value,
            departamento: document.getElementById('emp-departamento').value,
            fechaIngreso: document.getElementById('emp-fecha-ingreso').value,
            salario: document.getElementById('emp-salario').value || '',
            estadoLaboral: 'Activo'
        };
        
        try {
            await API.post('/api/empleados', data);
            Utils.showNotification('Empleado guardado', 'success');
            this.closeModal();
            await this.loadData();
        } catch (error) {
            console.error('Error guardando empleado:', error);
            Utils.showNotification('Error al guardar', 'error');
        }
    },
    
    eliminar: async function(id) {
        if (!confirm('¿Eliminar este empleado?')) return;
        try {
            await API.delete(`/api/empleados/${id}`);
            Utils.showNotification('Empleado eliminado', 'success');
            await this.loadData();
        } catch (error) {
            console.error('Error eliminando:', error);
            Utils.showNotification('Error al eliminar', 'error');
        }
    }
};

App.registerModule('employees', EmpleadosModule);
