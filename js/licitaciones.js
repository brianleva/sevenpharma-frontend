import { apiFetch, showAlert, renderTable } from './api.js';
import { checkAuth } from './auth.js';

// ========================================
// CRUD DE LICITACIONES
// ========================================

export const getLicitaciones = async () => {
    return await apiFetch('/licitaciones');
};

export const createLicitacion = async (data) => {
    return await apiFetch('/licitaciones', {
        method: 'POST',
        body: JSON.stringify(data),
    });
};

export const updateLicitacion = async (id, data) => {
    return await apiFetch(`/licitaciones/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
};

export const deleteLicitacion = async (id) => {
    return await apiFetch(`/licitaciones/${id}`, {
        method: 'DELETE',
    });
};

// ========================================
// RENDERIZAR LICITACIONES
// ========================================

export const renderLicitaciones = async () => {
    const container = document.getElementById('licitacionesBody');
    if (!container) return;

    try {
        const licitaciones = await getLicitaciones();

        const columns = [
            { field: 'idLicitacion' },
            { field: 'codigo' },
            { field: 'fechaGanada' },
            {
                render: (item) => `S/ ${Number(item.monto).toFixed(2)}`
            },
            {
                render: (item) => {
                    const colors = {
                        'ACTIVA': 'success',
                        'FINALIZADA': 'info',
                        'CANCELADA': 'danger'
                    };
                    return `<span class="badge bg-${colors[item.estado] || 'secondary'}">${item.estado}</span>`;
                }
            },
            {
                render: (item) => `
                    <div class="d-flex justify-content-center gap-2">
                        <button class="btn btn-warning btn-sm" onclick="window.editarLicitacion(${item.idLicitacion})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="window.eliminarLicitacion(${item.idLicitacion})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                `
            }
        ];

        renderTable(licitaciones, columns, 'licitacionesBody');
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
// RESET FORMULARIO
// ========================================

export const resetFormLicitacion = () => {
    document.getElementById('licitacionId').value = '';
    document.getElementById('codigo').value = '';
    document.getElementById('fechaGanada').value = '';
    document.getElementById('monto').value = '';
    document.getElementById('estadoLicitacion').value = 'ACTIVA';
    document.getElementById('licitacionModalTitle').textContent = 'Nueva Licitación';
};

// ========================================
// EXPONER FUNCIONES GLOBALMENTE
// ========================================

window.resetFormLicitacion = resetFormLicitacion;

window.editarLicitacion = async (id) => {
    try {
        const licitaciones = await getLicitaciones();
        const licitacion = licitaciones.find(l => l.idLicitacion === id);

        if (licitacion) {
            document.getElementById('licitacionId').value = licitacion.idLicitacion;
            document.getElementById('codigo').value = licitacion.codigo;
            document.getElementById('fechaGanada').value = licitacion.fechaGanada;
            document.getElementById('monto').value = licitacion.monto;
            document.getElementById('estadoLicitacion').value = licitacion.estado;
            document.getElementById('licitacionModalTitle').textContent = 'Editar Licitación';

            const modal = new bootstrap.Modal(document.getElementById('licitacionModal'));
            modal.show();
        }
    } catch (error) {
        showAlert('Error al cargar los datos', 'error');
    }
};

window.eliminarLicitacion = async (id) => {
    if (!confirm('¿Estás seguro de eliminar esta licitación?')) return;

    try {
        await deleteLicitacion(id);
        showAlert('Licitación eliminada exitosamente', 'success');
        await renderLicitaciones();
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

    await renderLicitaciones();

    const saveBtn = document.getElementById('saveLicitacionBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', async () => {
            const id = document.getElementById('licitacionId').value;
            const codigo = document.getElementById('codigo').value;
            const fechaGanada = document.getElementById('fechaGanada').value;
            const monto = parseFloat(document.getElementById('monto').value);
            const estado = document.getElementById('estadoLicitacion').value;

            if (!codigo || !fechaGanada || !monto) {
                showAlert('Todos los campos son obligatorios', 'error');
                return;
            }

            const data = { codigo, fechaGanada, monto, estado };

            try {
                if (id) {
                    await updateLicitacion(parseInt(id), data);
                    showAlert('Licitación actualizada exitosamente', 'success');
                } else {
                    await createLicitacion(data);
                    showAlert('Licitación creada exitosamente', 'success');
                }

                const modal = bootstrap.Modal.getInstance(document.getElementById('licitacionModal'));
                if (modal) modal.hide();

                await renderLicitaciones();
                resetFormLicitacion();
            } catch (error) {
                showAlert(error.message || 'Error al guardar', 'error');
            }
        });
    }
});