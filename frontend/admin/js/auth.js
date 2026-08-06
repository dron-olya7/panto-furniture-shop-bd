// ==========================================
// АВТОРИЗАЦИЯ
// ==========================================

export function checkAuth() {
    const adminUser = JSON.parse(localStorage.getItem('adminUser'));
    if (!adminUser) {
        window.location.href = 'login.html';
        return null;
    }
    return adminUser;
}

export function logout() {
    localStorage.removeItem('adminUser');
    window.location.href = 'login.html';
}

export function getAdminUser() {
    return JSON.parse(localStorage.getItem('adminUser'));
}