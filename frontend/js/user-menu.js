// ==========================================
// МЕНЮ ПОЛЬЗОВАТЕЛЯ
// ==========================================

export function initUserMenu() {
    const user = JSON.parse(localStorage.getItem('user'));
    const dropdown = document.getElementById('userDropdown');
    const userIcon = document.getElementById('userIcon');

    if (!dropdown || !userIcon) return;

    // Обновляем меню
    updateUserMenu(user);

    // Клик по иконке — открываем/закрываем меню
    userIcon.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('active');
    });

    // Закрытие по клику вне
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.user-icon') && !e.target.closest('.user-dropdown')) {
            dropdown.classList.remove('active');
        }
    });

    // Выход
    document.getElementById('userDropdownLogout')?.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('user');
        window.location.href = 'index.html';
    });
}

function updateUserMenu(user) {
    const avatar = document.getElementById('userDropdownAvatar');
    const name = document.getElementById('userDropdownName');
    const email = document.getElementById('userDropdownEmail');
    const loginLink = document.getElementById('userDropdownLogin');
    const logoutLink = document.getElementById('userDropdownLogout');
    const badge = document.getElementById('userBadge');

    if (user) {
        avatar.textContent = user.name.charAt(0).toUpperCase();
        name.textContent = user.name;
        email.textContent = user.email;
        loginLink.style.display = 'none';
        logoutLink.style.display = 'flex';
        if (badge) badge.style.display = 'flex';
    } else {
        avatar.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
        </svg>`;
        name.textContent = 'Guest';
        email.textContent = 'guest@example.com';
        loginLink.style.display = 'flex';
        logoutLink.style.display = 'none';
        if (badge) badge.style.display = 'none';
    }
}