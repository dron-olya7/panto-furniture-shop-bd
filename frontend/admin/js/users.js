// ==========================================
// УПРАВЛЕНИЕ ПОЛЬЗОВАТЕЛЯМИ
// ==========================================

let users = [];

// ==========================================
// ЗАГРУЗКА ПОЛЬЗОВАТЕЛЕЙ
// ==========================================
export async function loadUsers() {
    try {
        const adminUser = JSON.parse(localStorage.getItem('adminUser'));
        const response = await fetch('/api/admin/users', {
            headers: { 'x-user-id': adminUser.id }
        });

        if (!response.ok) throw new Error('Failed to load users');

        const data = await response.json();
        users = data.users || [];
        renderUsers();
        updateUsersCount();
    } catch (error) {
        console.error('Error loading users:', error);
        document.getElementById('usersGrid').innerHTML = `
            <div class="error-message">Failed to load users. Please try again.</div>
        `;
    }
}

// ==========================================
// РЕНДЕР ПОЛЬЗОВАТЕЛЕЙ
// ==========================================
function renderUsers() {
    const container = document.getElementById('usersGrid');

    if (!container) return;

    if (users.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>No users yet.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = users.map(user => `
        <div class="user-row" data-id="${user.id}">
            <div class="user-cell user-id">#${user.id}</div>
            <div class="user-cell user-name">
                <strong>${user.name}</strong>
            </div>
            <div class="user-cell user-email">${user.email}</div>
            <div class="user-cell user-role">
                <span class="role-badge ${user.role === 'admin' ? 'role-admin' : 'role-user'}">
                    ${user.role || 'user'}
                </span>
            </div>
            <div class="user-cell user-date">
                ${new Date(user.created_at).toLocaleDateString()}
            </div>
            <div class="user-cell user-actions">
                <button class="btn-edit" onclick="window.openChangePassword(${user.id})">🔑</button>
                ${user.role === 'admin' 
                    ? `<button class="btn-delete" onclick="window.deleteAdmin(${user.id})">🗑️</button>`
                    : `<button class="btn-delete" onclick="window.deleteUser(${user.id})">🗑️</button>`
                }
            </div>
        </div>
    `).join('');
}

// ==========================================
// ОБНОВЛЕНИЕ СЧЕТЧИКА
// ==========================================
function updateUsersCount() {
    const countEl = document.getElementById('usersCount');
    if (countEl) countEl.textContent = users.length;
}

// ==========================================
// ОТКРЫТИЕ ФОРМЫ ДОБАВЛЕНИЯ
// ==========================================
export function openAddUser() {
    document.getElementById('userFormTitle').textContent = 'Add New User';
    document.getElementById('userForm').reset();
    document.getElementById('userId').value = '';
    document.getElementById('userFormOverlay').classList.add('active');
}

// ==========================================
// ЗАКРЫТИЕ ФОРМЫ
// ==========================================
export function closeUserForm() {
    document.getElementById('userFormOverlay').classList.remove('active');
}

// ==========================================
// СОХРАНЕНИЕ ПОЛЬЗОВАТЕЛЯ
// ==========================================
export async function saveUser(e) {
    e.preventDefault();

    const adminUser = JSON.parse(localStorage.getItem('adminUser'));
    const data = {
        name: document.getElementById('userName').value.trim(),
        email: document.getElementById('userEmail').value.trim(),
        password: document.getElementById('userPassword').value,
        role: document.getElementById('userRole').value
    };

    if (!data.name || data.name.length < 2) {
        alert('Name must be at least 2 characters');
        return;
    }
    if (!data.email || !data.email.includes('@')) {
        alert('Please enter a valid email');
        return;
    }
    if (!data.password || data.password.length < 4) {
        alert('Password must be at least 4 characters');
        return;
    }

    try {
        const response = await fetch('/api/admin/users', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-user-id': adminUser.id
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to create user');
        }

        alert('User created successfully!');
        closeUserForm();
        await loadUsers();
    } catch (error) {
        console.error('Error creating user:', error);
        alert(error.message || 'Failed to create user. Please try again.');
    }
}

// ==========================================
// ОТКРЫТИЕ ФОРМЫ СМЕНЫ ПАРОЛЯ
// ==========================================
export function openChangePassword(userId) {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    document.getElementById('changePasswordTitle').textContent = `Change Password - ${user.name}`;
    document.getElementById('changeUserId').value = userId;
    document.getElementById('changePasswordForm').reset();
    document.getElementById('changePasswordOverlay').classList.add('active');
}

// ==========================================
// ЗАКРЫТИЕ ФОРМЫ СМЕНЫ ПАРОЛЯ
// ==========================================
export function closeChangePassword() {
    document.getElementById('changePasswordOverlay').classList.remove('active');
}

// ==========================================
// СОХРАНЕНИЕ НОВОГО ПАРОЛЯ
// ==========================================
export async function saveNewPassword(e) {
    e.preventDefault();

    const adminUser = JSON.parse(localStorage.getItem('adminUser'));
    const userId = document.getElementById('changeUserId').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (!newPassword || newPassword.length < 4) {
        alert('Password must be at least 4 characters');
        return;
    }

    if (newPassword !== confirmPassword) {
        alert('Passwords do not match');
        return;
    }

    try {
        const response = await fetch(`/api/admin/users/${userId}/password`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'x-user-id': adminUser.id
            },
            body: JSON.stringify({ password: newPassword })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to change password');
        }

        alert('Password changed successfully!');
        closeChangePassword();
        await loadUsers();
    } catch (error) {
        console.error('Error changing password:', error);
        alert(error.message || 'Failed to change password. Please try again.');
    }
}

// ==========================================
// УДАЛЕНИЕ ОБЫЧНОГО ПОЛЬЗОВАТЕЛЯ
// ==========================================
window.deleteUser = async function(id) {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
        const adminUser = JSON.parse(localStorage.getItem('adminUser'));
        const response = await fetch(`/api/admin/users/${id}`, {
            method: 'DELETE',
            headers: { 'x-user-id': adminUser.id }
        });

        if (!response.ok) throw new Error('Failed to delete user');

        alert('User deleted successfully!');
        await loadUsers();
    } catch (error) {
        console.error('Error deleting user:', error);
        alert('Failed to delete user. Please try again.');
    }
};

// ==========================================
// УДАЛЕНИЕ АДМИНА (с дополнительной защитой)
// ==========================================
window.deleteAdmin = async function(id) {
    // Получаем текущего пользователя
    const currentUser = JSON.parse(localStorage.getItem('adminUser'));
    
    // Проверяем, не пытается ли админ удалить сам себя
    if (currentUser.id === id) {
        alert('❌ You cannot delete your own admin account!');
        return;
    }

    // Двойное подтверждение для админа
    if (!confirm('⚠️ WARNING: You are about to delete an ADMIN user. This action cannot be undone. Are you sure?')) {
        return;
    }

    if (!confirm('Are you ABSOLUTELY sure? This admin will lose all access.')) {
        return;
    }

    try {
        const adminUser = JSON.parse(localStorage.getItem('adminUser'));
        const response = await fetch(`/api/admin/users/${id}`, {
            method: 'DELETE',
            headers: { 'x-user-id': adminUser.id }
        });

        if (!response.ok) throw new Error('Failed to delete admin');

        alert('Admin deleted successfully!');
        await loadUsers();
    } catch (error) {
        console.error('Error deleting admin:', error);
        alert('Failed to delete admin. Please try again.');
    }
};

// Делаем функции глобальными
window.loadUsers = loadUsers;
window.openAddUser = openAddUser;
window.closeUserForm = closeUserForm;
window.saveUser = saveUser;
window.openChangePassword = openChangePassword;
window.closeChangePassword = closeChangePassword;
window.saveNewPassword = saveNewPassword;