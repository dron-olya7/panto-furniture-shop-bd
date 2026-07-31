export async function loadPartials() {
    console.log('🔄 Starting to load partials...');

    try {
        // 1. Header
        const headerPlaceholder = document.getElementById('header-placeholder');
        if (headerPlaceholder) {
            console.log('🔍 Header placeholder found. Fetching...');
            // Пробуем разные варианты путей, если один не сработает
            fetch(`js/components/${componentName}.html`)
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}. Check path to /components/header.html`);
            }
            
            const html = await response.text();
            headerPlaceholder.innerHTML = html;
            console.log('✅ Header loaded successfully');
            
            // Инициализация бургера после вставки HTML
            initBurgerMenu();
        } else {
            console.warn('⚠️ Header placeholder (#header-placeholder) not found in HTML');
        }

        // 2. Footer
        const footerPlaceholder = document.getElementById('footer-placeholder');
        if (footerPlaceholder) {
            console.log('🔍 Footer placeholder found. Fetching...');
            const response = await fetch('/components/footer.html');
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}. Check path to /components/footer.html`);
            }

            const html = await response.text();
            footerPlaceholder.innerHTML = html;
            console.log('✅ Footer loaded successfully');
        } else {
            console.warn('⚠️ Footer placeholder (#footer-placeholder) not found in HTML');
        }

    } catch (error) {
        console.error('❌ CRITICAL ERROR loading partials:', error);
    }
}

function initBurgerMenu() {
    const burger = document.querySelector('.burger-menu');
    if (burger) {
        burger.addEventListener('click', () => {
            burger.classList.toggle('active');
            // Логика открытия меню
        });
    }
}