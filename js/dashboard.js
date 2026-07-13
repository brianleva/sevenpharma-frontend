import { apiFetch } from './api.js';
import { checkAuth } from './auth.js';

// ========================================
// CARGAR DASHBOARD
// ========================================

document.addEventListener('DOMContentLoaded', async () => {
    const isAuth = await checkAuth();
    if (!isAuth) {
        window.location.href = 'index.html';
        return;
    }

    await cargarEstadisticas();
    await cargarUltimosRegistros();
});

// ========================================
// CARGAR ESTADÍSTICAS
// ========================================

async function cargarEstadisticas() {
    try {
        const hospitales = await apiFetch('/hospitales');
        document.getElementById('totalHospitales').textContent = hospitales.length;

        const licitaciones = await apiFetch('/licitaciones');
        document.getElementById('totalLicitaciones').textContent = licitaciones.length;

        const entregas = await apiFetch('/entregas');
        document.getElementById('totalEntregas').textContent = entregas.length;

        const reportes = await apiFetch('/reportes');
        document.getElementById('totalReportes').textContent = reportes.length;

    } catch (error) {
        console.error('Error cargando estadísticas:', error);
    }
}

// ========================================
// CARGAR ÚLTIMOS REGISTROS
// ========================================

async function cargarUltimosRegistros() {
    try {
        // Últimos 5 hospitales
        const hospitales = await apiFetch('/hospitales');
        const ultimosHospitales = hospitales.slice(-5).reverse();
        const hospitalesBody = document.getElementById('ultimosHospitales');

        if (ultimosHospitales.length === 0) {
            hospitalesBody.innerHTML = `<tr><td colspan="2" class="text-center text-muted">No hay hospitales registrados</td></tr>`;
        } else {
            hospitalesBody.innerHTML = ultimosHospitales.map(h =>
                `<tr><td>${h.nombre}</td><td>${h.distrito || '-'}</td></tr>`
            ).join('');
        }

        // Últimas 5 licitaciones
        const licitaciones = await apiFetch('/licitaciones');
        const ultimasLicitaciones = licitaciones.slice(-5).reverse();
        const licitacionesBody = document.getElementById('ultimasLicitaciones');

        if (ultimasLicitaciones.length === 0) {
            licitacionesBody.innerHTML = `<tr><td colspan="2" class="text-center text-muted">No hay licitaciones registradas</td></tr>`;
        } else {
            licitacionesBody.innerHTML = ultimasLicitaciones.map(l =>
                `<tr><td>${l.codigo}</td><td><span class="badge bg-${l.estado === 'ACTIVA' ? 'success' : l.estado === 'FINALIZADA' ? 'info' : 'danger'}">${l.estado}</span></td></tr>`
            ).join('');
        }

    } catch (error) {
        console.error('Error cargando últimos registros:', error);
    }
}