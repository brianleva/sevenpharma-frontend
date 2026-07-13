import { apiFetch, showAlert, renderTable } from './api.js';
import { checkAuth } from './auth.js';

// ========================================
// CRUD DE ENTREGAS
// ========================================

export const getEntregas = async () => {
    return await apiFetch('/entregas');
};

export const createEntrega = async (data) => {
    return await apiFetch('/entregas', {
        method: 'POST',
        body: JSON.stringify(data),
    });
};

export const updateEntrega = async (id, data) => {
    return await apiFetch(`/entregas/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
};

export const deleteEntrega = async (id) => {
    return await apiFetch(`/entregas/${id}`, {
        method: 'DELETE',
    });
};

// ========================================
// OBTENER DATOS PARA SELECTS
// ========================================

const getHospitales = async () => {
    return await apiFetch('/hospitales');
};

const getLicitaciones = async () => {
    return await apiFetch('/licitaciones');
};

// ========================================
// RENDERIZAR ENTREGAS
// ========================================

export const renderEntregas = async () => {
    const container = document.getElementById('entregasBody');
    if (!container) return;

    try {
        const entregas = await getEntregas();

        const columns = [
            { field: 'idEntrega' },
            {
                render: (item) => item.idLicitacion || '-'
            },
            {
                render: (item) => item.idHospital || '-'
            },
            { field: 'fechaProgramada' },
            {
                render: (item) => item.fechaRealizada || 'Pendiente'
            },
            {
                render: (item) => {
                    const colors = {
                        'PENDIENTE': 'warning',
                        'EN_CAMINO': 'info',
                        'ENTREGADO': 'success',
                        'ATRASADO': 'danger'
                    };
                    return `<span class="badge bg-${colors[item.estado] || 'secondary'}">${item.estado}</span>`;
                }
            },
            {
                render: (item) => `
                    <div class="d-flex justify-content-center gap-2">
                        <button class="btn btn-warning btn-sm" onclick="window.editarEntrega(${item.idEntrega})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="window.eliminarEntrega(${item.idEntrega})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                `
            }
        ];

        renderTable(entregas, columns, 'entregasBody');
    } catch (error) {
        container.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-danger py-4">
                    <i class="fas fa-exclamation-circle me-2"></i>Error: ${error.message}
                </td>
            </tr>
        `;
    }
};

// ========================================
// CARGAR SELECTS
// ========================================

export const cargarSelectsEntrega = async () => {
    try {
        const hospitales = await getHospitales();
        const hospitalSelect = document.getElementById('idHospital');
        if (hospitalSelect) {
            hospitalSelect.innerHTML = '<option value="">Seleccione un hospital...</option>';
            hospitales.forEach(h => {
                hospitalSelect.innerHTML += `<option value="${h.idHospital}">${h.nombre}</option>`;
            });
        }

        const licitaciones = await getLicitaciones();
        const licitacionSelect = document.getElementById('idLicitacion');
        if (licitacionSelect) {
            licitacionSelect.innerHTML = '<option value="">Seleccione una licitación...</option>';
            licitaciones.forEach(l => {
                licitacionSelect.innerHTML += `<option value="${l.idLicitacion}">${l.codigo}</option>`;
            });
        }
    } catch (error) {
        console.error('Error cargando selects:', error);
    }
};

// ========================================
// RESET FORMULARIO
// ========================================

export const resetFormEntrega = () => {
    document.getElementById('entregaId').value = '';
    document.getElementById('idLicitacion').value = '';
    document.getElementById('idHospital').value = '';
    document.getElementById('fechaProgramada').value = '';
    document.getElementById('fechaRealizada').value = '';
    document.getElementById('estadoEntrega').value = 'PENDIENTE';
    document.getElementById('entregaModalTitle').textContent = 'Nueva Entrega';
    cargarSelectsEntrega();
};

// ========================================
// EXPONER FUNCIONES GLOBALMENTE
// ========================================

window.resetFormEntrega = resetFormEntrega;

window.editarEntrega = async (id) => {
    try {
        const entregas = await getEntregas();
        const entrega = entregas.find(e => e.idEntrega === id);

        if (entrega) {
            document.getElementById('entregaId').value = entrega.idEntrega;
            document.getElementById('idLicitacion').value = entrega.idLicitacion;
            document.getElementById('idHospital').value = entrega.idHospital;
            document.getElementById('fechaProgramada').value = entrega.fechaProgramada;
            document.getElementById('fechaRealizada').value = entrega.fechaRealizada || '';
            document.getElementById('estadoEntrega').value = entrega.estado;
            document.getElementById('entregaModalTitle').textContent = 'Editar Entrega';

            const modal = new bootstrap.Modal(document.getElementById('entregaModal'));
            modal.show();
        }
    } catch (error) {
        showAlert('Error al cargar los datos', 'error');
    }
};

window.eliminarEntrega = async (id) => {
    if (!confirm('¿Estás seguro de eliminar esta entrega?')) return;

    try {
        await deleteEntrega(id);
        showAlert('Entrega eliminada exitosamente', 'success');
        await renderEntregas();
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

    await cargarSelectsEntrega();
    await renderEntregas();

    const saveBtn = document.getElementById('saveEntregaBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', async () => {
            const id = document.getElementById('entregaId').value;
            const idLicitacion = parseInt(document.getElementById('idLicitacion').value);
            const idHospital = parseInt(document.getElementById('idHospital').value);
            const fechaProgramada = document.getElementById('fechaProgramada').value;
            const fechaRealizada = document.getElementById('fechaRealizada').value || null;
            const estado = document.getElementById('estadoEntrega').value;

            if (!idLicitacion || !idHospital || !fechaProgramada) {
                showAlert('Licitación, Hospital y Fecha Programada son obligatorios', 'error');
                return;
            }

            const data = { idLicitacion, idHospital, fechaProgramada, fechaRealizada, estado };

            try {
                if (id) {
                    await updateEntrega(parseInt(id), data);
                    showAlert('Entrega actualizada exitosamente', 'success');
                } else {
                    await createEntrega(data);
                    showAlert('Entrega creada exitosamente', 'success');
                }

                const modal = bootstrap.Modal.getInstance(document.getElementById('entregaModal'));
                if (modal) modal.hide();

                await renderEntregas();
                resetFormEntrega();
            } catch (error) {
                showAlert(error.message || 'Error al guardar', 'error');
            }
        });
    }
});