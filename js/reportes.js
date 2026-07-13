import { apiFetch, showAlert, renderTable } from './api.js';
import { checkAuth } from './auth.js';

// ========================================
// CRUD DE REPORTES
// ========================================

export const getReportes = async () => {
    return await apiFetch('/reportes');
};

export const createReporte = async (data) => {
    return await apiFetch('/reportes', {
        method: 'POST',
        body: JSON.stringify(data),
    });
};

export const updateReporte = async (id, data) => {
    return await apiFetch(`/reportes/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
};

export const deleteReporte = async (id) => {
    return await apiFetch(`/reportes/${id}`, {
        method: 'DELETE',
    });
};

// ========================================
// OBTENER USUARIOS PARA SELECT
// ========================================

const getUsuarios = async () => {
    return await apiFetch('/usuarios');
};

// ========================================
// RENDERIZAR REPORTES
// ========================================

export const renderReportes = async () => {
    const container = document.getElementById('reportesBody');
    if (!container) return;

    try {
        const reportes = await getReportes();

        const columns = [
            { field: 'idReporte' },
            {
                render: (item) => item.idUsuario || '-'
            },
            { field: 'tipo' },
            { field: 'fechaGeneracion' },
            {
                render: (item) => {
                    const colors = {
                        'PDF': 'danger',
                        'EXCEL': 'success'
                    };
                    return `<span class="badge bg-${colors[item.formato] || 'secondary'}">${item.formato}</span>`;
                }
            },
            {
                render: (item) => `
                    <div class="d-flex justify-content-center gap-2">
                        <button class="btn btn-warning btn-sm" onclick="window.editarReporte(${item.idReporte})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="window.eliminarReporte(${item.idReporte})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                `
            }
        ];

        renderTable(reportes, columns, 'reportesBody');
    } catch (error) {
        container.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger py-4">
                    <i class="fas fa-exclamation-circle me-2"></i>Error: ${error.message}
                </td>
            </tr>
        `;
    }
};

// ========================================
// CARGAR SELECT DE USUARIOS
// ========================================

export const cargarUsuarios = async () => {
    try {
        const usuarios = await getUsuarios();
        const userSelect = document.getElementById('idUsuario');
        if (userSelect) {
            userSelect.innerHTML = '<option value="">Seleccione un usuario...</option>';
            usuarios.forEach(u => {
                userSelect.innerHTML += `<option value="${u.idUsuario}">${u.nombre} (${u.email})</option>`;
            });
        }
    } catch (error) {
        console.error('Error cargando usuarios:', error);
    }
};

// ========================================
// RESET FORMULARIO
// ========================================

export const resetFormReporte = () => {
    document.getElementById('reporteId').value = '';
    document.getElementById('idUsuario').value = '';
    document.getElementById('tipo').value = '';
    document.getElementById('formatoReporte').value = 'PDF';
    document.getElementById('reporteModalTitle').textContent = 'Nuevo Reporte';
    cargarUsuarios();
};

// ========================================
// EXPONER FUNCIONES GLOBALMENTE
// ========================================

window.resetFormReporte = resetFormReporte;

window.editarReporte = async (id) => {
    try {
        const reportes = await getReportes();
        const reporte = reportes.find(r => r.idReporte === id);

        if (reporte) {
            document.getElementById('reporteId').value = reporte.idReporte;
            document.getElementById('idUsuario').value = reporte.idUsuario;
            document.getElementById('tipo').value = reporte.tipo;
            document.getElementById('formatoReporte').value = reporte.formato;
            document.getElementById('reporteModalTitle').textContent = 'Editar Reporte';

            const modal = new bootstrap.Modal(document.getElementById('reporteModal'));
            modal.show();
        }
    } catch (error) {
        showAlert('Error al cargar los datos', 'error');
    }
};

window.eliminarReporte = async (id) => {
    if (!confirm('¿Estás seguro de eliminar este reporte?')) return;

    try {
        await deleteReporte(id);
        showAlert('Reporte eliminado exitosamente', 'success');
        await renderReportes();
    } catch (error) {
        showAlert(error.message || 'Error al eliminar', 'error');
    }
};

// ========================================
// EVENTOS
// ========================================

document.addEventListener('DOMContentLoaded', async () => {
    const isAuth = await checkAuth();
    if (!isAuth) {
        window.location.href = 'index.html';
        return;
    }

    await cargarUsuarios();
    await renderReportes();

    const saveBtn = document.getElementById('saveReporteBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', async () => {
            const id = document.getElementById('reporteId').value;
            const idUsuario = parseInt(document.getElementById('idUsuario').value);
            const tipo = document.getElementById('tipo').value;
            const formato = document.getElementById('formatoReporte').value;

            if (!idUsuario || !tipo) {
                showAlert('Usuario y Tipo son obligatorios', 'error');
                return;
            }

            const data = { idUsuario, tipo, formato };

            try {
                if (id) {
                    await updateReporte(parseInt(id), data);
                    showAlert('Reporte actualizado exitosamente', 'success');
                } else {
                    await createReporte(data);
                    showAlert('Reporte creado exitosamente', 'success');
                }

                const modal = bootstrap.Modal.getInstance(document.getElementById('reporteModal'));
                if (modal) modal.hide();

                await renderReportes();
                resetFormReporte();
            } catch (error) {
                showAlert(error.message || 'Error al guardar', 'error');
            }
        });
    }
});