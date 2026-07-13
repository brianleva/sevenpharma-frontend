// ========================================
// CONFIGURACIÓN DE LA API
// ========================================

const API_URL = 'http://localhost:8080/api';

// ========================================
// MANEJO DEL TOKEN
// ========================================

export const getToken = () => localStorage.getItem('token');

export const setToken = (token) => localStorage.setItem('token', token);

export const removeToken = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
};

export const getUser = () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
};

export const setUser = (user) => localStorage.setItem('user', JSON.stringify(user));

// ========================================
// PETICIONES API
// ========================================

export const apiFetch = async (endpoint, options = {}) => {
    const token = getToken();

    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers,
        });

        const data = await response.json();

        if (!response.ok) {
            if (response.status === 401 || response.status === 403) {
                removeToken();
                window.location.href = 'index.html';
                throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
            }
            throw new Error(data.message || data || 'Error en la petición');
        }

        return data;
    } catch (error) {
        console.error('Error en apiFetch:', error);
        throw error;
    }
};

// ========================================
// FUNCIONES DE UTILIDAD
// ========================================

export const showAlert = (message, type = 'success', containerId = 'alertMessage') => {
    const container = document.getElementById(containerId);
    if (!container) return;

    const alertClass = type === 'success' ? 'alert-success' :
                       type === 'error' ? 'alert-danger' :
                       type === 'warning' ? 'alert-warning' : 'alert-info';

    container.innerHTML = `
        <div class="alert ${alertClass} alert-dismissible fade show" role="alert">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'} me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    container.style.display = 'block';

    setTimeout(() => {
        container.style.display = 'none';
    }, 5000);
};

export const renderTable = (data, columns, containerId) => {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!data || data.length === 0) {
        container.innerHTML = `
            <tr>
                <td colspan="${columns.length}" class="text-center text-muted py-4">
                    <i class="fas fa-inbox me-2"></i>No hay registros disponibles
                </td>
            </tr>
        `;
        return;
    }

    let html = '';
    data.forEach(item => {
        html += '<tr>';
        columns.forEach(col => {
            const value = col.render ? col.render(item) : (item[col.field] || '-');
            html += `<td>${value}</td>`;
        });
        html += '</tr>';
    });

    container.innerHTML = html;
};