// ==========================================
// ЗАГРУЗЧИК КОМПОНЕНТОВ (header, footer)
// ==========================================

// Функция для загрузки компонента
function loadComponent(componentName, targetId) {
    const target = document.getElementById(targetId);
    if (!target) {
        console.error(`❌ Target element #${targetId} not found`);
        return;
    }

    fetch(`/js/components/${componentName}.html`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.text();
        })
        .then(html => {
            target.innerHTML = html;
            
            // Обновляем активную ссылку в навигации
            updateActiveNavLink();
            
            // Обновляем год в копирайте
            updateCopyrightYear();
            
            // Инициализируем бургер-меню
            initBurgerMenu();
            
            // Инициализируем дропдаун
            initDropdowns();
            
            // Инициализируем скролл хедера
            initHeaderScroll();
            
            console.log(`✅ ${componentName} loaded`);
        })
        .catch(error => {
            console.error(`❌ Error loading ${componentName}:`, error);
            target.innerHTML = `<p style="color: red; padding: 20px;">Error loading ${componentName}</p>`;
        });
}

// Обновление активной ссылки в навигации
function updateActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav a:not(.dropdown-trigger)');
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        const href = link.getAttribute('href');
        if (href === currentPage) {
            link.classList.add('active');
        }
    });
}

// Обновление года в копирайте
function updateCopyrightYear() {
    const copyrightElements = document.querySelectorAll('#copyright');
    const currentYear = new Date().getFullYear();
    copyrightElements.forEach(el => {
        el.textContent = currentYear;
    });
}

// ==========================================
// ХЕДЕР ПРИ СКРОЛЛЕ
// ==========================================
function initHeaderScroll() {
    const header = document.querySelector('.header');
    if (!header) return;

    // Удаляем старые обработчики
    const scrollHandler = function() {
        if (window.scrollY > 200) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };

    // Убираем предыдущие обработчики, если есть
    window.removeEventListener('scroll', scrollHandler);
    window.addEventListener('scroll', scrollHandler);
}

// ==========================================
// БУРГЕР-МЕНЮ
// ==========================================
function initBurgerMenu() {
    const burger = document.querySelector('.burger-menu');
    const nav = document.querySelector('.nav');
    const overlay = document.querySelector('.nav-overlay');

    if (!burger || !nav) return;

    // Удаляем старые обработчики
    const newBurger = burger.cloneNode(true);
    burger.parentNode.replaceChild(newBurger, burger);

    function toggleMenu() {
        newBurger.classList.toggle('active');
        nav.classList.toggle('open');
        if (overlay) {
            overlay.classList.toggle('active');
        }
        document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
    }

    function closeMenu() {
        newBurger.classList.remove('active');
        nav.classList.remove('open');
        if (overlay) {
            overlay.classList.remove('active');
        }
        document.body.style.overflow = '';
    }

    newBurger.addEventListener('click', toggleMenu);

    if (overlay) {
        overlay.addEventListener('click', closeMenu);
    }

    nav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    window.addEventListener('resize', function () {
        if (window.innerWidth > 992 && nav.classList.contains('open')) {
            closeMenu();
        }
    });
}

// ==========================================
// ДРОПДАУН
// ==========================================
function initDropdowns() {
    const dropdowns = document.querySelectorAll('.dropdown');

    dropdowns.forEach(dropdown => {
        const trigger = dropdown.querySelector('.dropdown-trigger');
        const menu = dropdown.querySelector('.dropdown-menu');
        
        if (!trigger || !menu) return;

        // Удаляем старые обработчики
        const newTrigger = trigger.cloneNode(true);
        trigger.parentNode.replaceChild(newTrigger, trigger);

        let isOpen = false;

        newTrigger.addEventListener('mouseenter', function () {
            isOpen = true;
            this.style.color = '#E58411';
            const svgPath = this.querySelector('svg path');
            if (svgPath) {
                svgPath.style.fill = '#E58411';
            }
            menu.style.opacity = '1';
            menu.style.visibility = 'visible';
            menu.style.transform = 'translateY(0)';
        });

        newTrigger.addEventListener('mouseleave', function () {
            isOpen = false;
            setTimeout(() => {
                if (!isOpen) {
                    this.style.color = '';
                    const svgPath = this.querySelector('svg path');
                    if (svgPath) {
                        svgPath.style.fill = '';
                    }
                    menu.style.opacity = '0';
                    menu.style.visibility = 'hidden';
                    menu.style.transform = 'translateY(-10px)';
                }
            }, 100);
        });

        menu.addEventListener('mouseenter', function () {
            isOpen = true;
            newTrigger.style.color = '#E58411';
            const svgPath = newTrigger.querySelector('svg path');
            if (svgPath) {
                svgPath.style.fill = '#E58411';
            }
        });

        menu.addEventListener('mouseleave', function () {
            isOpen = false;
            newTrigger.style.color = '';
            const svgPath = newTrigger.querySelector('svg path');
            if (svgPath) {
                svgPath.style.fill = '';
            }
            menu.style.opacity = '0';
            menu.style.visibility = 'hidden';
            menu.style.transform = 'translateY(-10px)';
        });
    });
}

// Загрузка компонентов при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    // Загружаем хедер
    loadComponent('header', 'header-placeholder');
    
    // Загружаем футер
    loadComponent('footer', 'footer-placeholder');
});