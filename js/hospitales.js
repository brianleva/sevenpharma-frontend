import { apiFetch, showAlert, renderTable } from './api.js';
import { checkAuth } from './auth.js';

// ========================================
// CRUD DE HOSPITALES
// ========================================

export const getHospitales = async () => {
    return await apiFetch('/hospitales');
};

export const createHospital = async (data) => {
    return await apiFetch('/hospitales', {
        method: 'POST',
        body: JSON.stringify(data),
    });
};

export const updateHospital = async (id, data) => {
    return await apiFetch(`/hospitales/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
};

export const deleteHospital = async (id) => {
    return await apiFetch(`/hospitales/${id}`, {
        method: 'DELETE',
    });
};

// ========================================
// RENDERIZAR HOSPITALES
// ========================================

export const renderHospitales = async () => {
    const container = document.getElementById('hospitalesBody');
    if (!container) return;

    try {
        const hospitales = await getHospitales();

        const columns = [
            { field: 'idHospital' },
            { field: 'nombre' },
            { field: 'direccion' },
            { field: 'distrito' },
            {
                render: (item) => `
                    <div class="d-flex justify-content-center gap-2">
                        <button class="btn btn-warning btn-sm" onclick="window.editarHospital(${item.idHospital})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="window.eliminarHospital(${item.idHospital})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                `
            }
        ];

        renderTable(hospitales, columns, 'hospitalesBody');
    } catch (error) {
        container.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-danger py-4">
                    <i class="fas fa-exclamation-circle me-2"></i>Error: ${error.message}
                </td>
            </tr>
        `;
    }
};

// ========================================
// RESET FORMULARIO
// ========================================

export const resetForm = () => {
    document.getElementById('hospitalId').value = '';
    document.getElementById('nombre').value = '';
    document.getElementById('direccion').value = '';
    document.getElementById('distrito').value = '';
    document.getElementById('hospitalModalTitle').textContent = 'Nuevo Hospital';
};

// ========================================
// EXPONER FUNCIONES GLOBALMENTE
// ========================================

window.resetForm = resetForm;

window.editarHospital = async (id) => {
    try {
        const hospitales = await getHospitales();
        const hospital = hospitales.find(h => h.idHospital === id);

        if (hospital) {
            document.getElementById('hospitalId').value = hospital.idHospital;
            document.getElementById('nombre').value = hospital.nombre;
            document.getElementById('direccion').value = hospital.direccion || '';
            document.getElementById('distrito').value = hospital.distrito || '';
            document.getElementById('hospitalModalTitle').textContent = 'Editar Hospital';

            const modal = new bootstrap.Modal(document.getElementById('hospitalModal'));
            modal.show();
        }
    } catch (error) {
        showAlert('Error al cargar los datos', 'error');
    }
};

window.eliminarHospital = async (id) => {
    if (!confirm('¿Estás seguro de eliminar este hospital?')) return;

    try {
        await deleteHospital(id);
        showAlert('Hospital eliminado exitosamente', 'success');
        await renderHospitales();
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

    await renderHospitales();

    const saveBtn = document.getElementById('saveHospitalBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', async () => {
            const id = document.getElementById('hospitalId').value;
            const nombre = document.getElementById('nombre').value;
            const direccion = document.getElementById('direccion').value;
            const distrito = document.getElementById('distrito').value;

            if (!nombre) {
                showAlert('El nombre es obligatorio', 'error');
                return;
            }

            const data = { nombre, direccion, distrito };

            try {
                if (id) {
                    await updateHospital(parseInt(id), data);
                    showAlert('Hospital actualizado exitosamente', 'success');
                } else {
                    await createHospital(data);
                    showAlert('Hospital creado exitosamente', 'success');
                }

                const modal = bootstrap.Modal.getInstance(document.getElementById('hospitalModal'));
                if (modal) modal.hide();

                await renderHospitales();
                resetForm();
            } catch (error) {
                showAlert(error.message || 'Error al guardar', 'error');
            }
        });
    }
});