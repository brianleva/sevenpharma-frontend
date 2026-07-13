import { apiFetch, setToken, setUser, removeToken, getUser, showAlert, getToken } from './api.js';

// ========================================
// LOGIN
// ========================================

export const login = async (email, password) => {
    try {
        const response = await apiFetch('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });

        setToken(response.token);
        setUser({
            email: response.email,
            nombre: response.nombre,
            roles: response.roles,
        });

        return response;
    } catch (error) {
        throw error;
    }
};

// ========================================
// REGISTRO
// ========================================

export const register = async (nombre, email, password) => {
    try {
        return await apiFetch('/auth/registro', {
            method: 'POST',
            body: JSON.stringify({ nombre, email, password }),
        });
    } catch (error) {
        throw error;
    }
};

// ========================================
// LOGOUT
// ========================================

export const logout = () => {
    removeToken();
    window.location.href = 'index.html';
};

// ========================================
// VERIFICAR AUTENTICACIÓN
// ========================================

export const checkAuth = async () => {
    const token = getToken();
    if (!token) return false;

    try {
        await apiFetch('/test/auth');
        return true;
    } catch (error) {
        removeToken();
        return false;
    }
};

// ========================================
// EVENTOS DE AUTENTICACIÓN
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    // --- LOGIN ---
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const loginBtn = document.getElementById('loginBtn');

            loginBtn.disabled = true;
            loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i> Cargando...';

            try {
                await login(email, password);
                window.location.href = 'dashboard.html';
            } catch (error) {
                showAlert(error.message || 'Credenciales inválidas', 'error');
                loginBtn.disabled = false;
                loginBtn.innerHTML = '<i class="fas fa-sign-in-alt me-2"></i> Iniciar Sesión';
            }
        });
    }

    // --- REGISTRO ---
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const nombre = document.getElementById('regNombre').value;
            const email = document.getElementById('regEmail').value;
            const password = document.getElementById('regPassword').value;

            try {
                await register(nombre, email, password);
                const alertContainer = document.getElementById('registerAlert');
                if (alertContainer) {
                    alertContainer.innerHTML = `
                        <div class="alert alert-success alert-dismissible fade show">
                            <i class="fas fa-check-circle me-2"></i>Usuario registrado exitosamente
                            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                        </div>
                    `;
                }

                setTimeout(() => {
                    const modal = bootstrap.Modal.getInstance(document.getElementById('registerModal'));
                    if (modal) modal.hide();
                    registerForm.reset();
                }, 1500);
            } catch (error) {
                const alertContainer = document.getElementById('registerAlert');
                if (alertContainer) {
                    alertContainer.innerHTML = `
                        <div class="alert alert-danger alert-dismissible fade show">
                            <i class="fas fa-exclamation-circle me-2"></i>${error.message || 'Error en el registro'}
                            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                        </div>
                    `;
                }
            }
        });
    }

    // --- LOGOUT ---
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }

    // --- MOSTRAR NOMBRE DE USUARIO ---
    const user = getUser();
    const userNameSpan = document.getElementById('userName');
    if (userNameSpan && user) {
        userNameSpan.textContent = user.nombre || user.email || 'Usuario';
    }
});