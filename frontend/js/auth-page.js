// ==========================================
// СТРАНИЦА ЛОГИНА / РЕГИСТРАЦИИ
// ==========================================
import { loadPartials } from './loaders/loader.js';


document.addEventListener('DOMContentLoaded', async () => {
    await loadPartials();
    console.log('✅ Auth page loaded');

    // Эффект шапки при скролле
    initHeaderScroll();

 

    // Если пользователь уже авторизован
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
        window.location.href = 'account.html';
    }
});

// ==========================================
// ЭФФЕКТ ШАПКИ ПРИ СКРОЛЛЕ
// ==========================================
function initHeaderScroll() {
    const header = document.querySelector('.header');
    if (!header) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

// ==========================================
// ПЕРЕКЛЮЧЕНИЕ МЕЖДУ ФОРМАМИ
// ==========================================
window.showRegister = function() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('registerForm').style.display = 'block';
    document.getElementById('loginError').style.display = 'none';
    document.getElementById('registerError').style.display = 'none';
};

window.showLogin = function() {
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('registerForm').style.display = 'none';
    document.getElementById('loginError').style.display = 'none';
    document.getElementById('registerError').style.display = 'none';
};

// ==========================================
// ЛОГИН
// ==========================================
window.handleLogin = async function() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    const errorEl = document.getElementById('loginError');

    errorEl.style.display = 'none';

    if (!email || !password) {
        errorEl.textContent = 'Please fill in all fields';
        errorEl.style.display = 'block';
        return;
    }

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Login failed');
        }

        localStorage.setItem('user', JSON.stringify(data));
        window.location.href = 'account.html';

    } catch (error) {
        errorEl.textContent = error.message;
        errorEl.style.display = 'block';
    }
};

// ==========================================
// РЕГИСТРАЦИЯ
// ==========================================
window.handleRegister = async function() {
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    const errorEl = document.getElementById('registerError');

    errorEl.style.display = 'none';

    if (!name || name.length < 2) {
        errorEl.textContent = 'Name must be at least 2 characters';
        errorEl.style.display = 'block';
        return;
    }
    if (!email || !email.includes('@')) {
        errorEl.textContent = 'Please enter a valid email';
        errorEl.style.display = 'block';
        return;
    }
    if (!password || password.length < 4) {
        errorEl.textContent = 'Password must be at least 4 characters';
        errorEl.style.display = 'block';
        return;
    }
    if (password !== confirmPassword) {
        errorEl.textContent = 'Passwords do not match';
        errorEl.style.display = 'block';
        return;
    }

    try {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Registration failed');
        }

        alert('Account created successfully! Please sign in.');
        showLogin();
        
        document.getElementById('registerName').value = '';
        document.getElementById('registerEmail').value = '';
        document.getElementById('registerPassword').value = '';
        document.getElementById('registerConfirmPassword').value = '';

    } catch (error) {
        errorEl.textContent = error.message;
        errorEl.style.display = 'block';
    }
};